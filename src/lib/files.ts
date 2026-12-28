// @ts-nocheck
// A file system for the engine, in the page's memory. Knotrail's Repository is a SQLite file,
// and SQLite built for WASI asks its host for files through these calls.
// These are the 26 wasi_snapshot_preview1 imports that a demo with a repository needs, over one flat directory.
const OK = 0, EBADF = 8, EEXIST = 20, EINVAL = 28, EISDIR = 31, ENOENT = 44, ENOTDIR = 54, ENOTSUP = 58;
const DIR = 3, FILE = 4, CHARACTER = 2;
const O_CREAT = 1, O_DIRECTORY = 2, O_EXCL = 4, O_TRUNC = 8, APPEND = 1;

/** Files in memory. `snapshot` gives all of them as one piece of bytes, and `restore` takes it back. */
export class MemoryFiles {
	files = new Map(); // name -> { bytes: Uint8Array, size: number }
	exists(name) { return this.files.has(name); }
	names() { return [...this.files.keys()]; }
	create(name) { this.files.set(name, { bytes: new Uint8Array(4096), size: 0 }); }
	remove(name) { this.files.delete(name); }
	rename(name, to) { this.files.set(to, this.files.get(name)); this.files.delete(name); }
	size(name) { return this.files.get(name).size; }
	truncate(name, size) {
		const file = this.files.get(name);
		if (size > file.bytes.length) this.#grow(file, size);
		if (size < file.size) file.bytes.fill(0, size, file.size);
		file.size = size;
	}
	#grow(file, least) {
		const bytes = new Uint8Array(Math.max(least, file.bytes.length * 2));
		bytes.set(file.bytes.subarray(0, file.size));
		file.bytes = bytes;
	}
	read(name, into, at) {
		const file = this.files.get(name);
		const part = file.bytes.subarray(Math.min(at, file.size), Math.min(at + into.length, file.size));
		into.set(part);
		return part.length;
	}
	write(name, from, at) {
		const file = this.files.get(name);
		if (at + from.length > file.bytes.length) this.#grow(file, at + from.length);
		file.bytes.set(from, at);
		file.size = Math.max(file.size, at + from.length);
		return from.length;
	}
	flush() {}
	/** Every file, as: count, then for each a name length, a name, a size and the content. */
	snapshot() {
		const names = this.names().sort(), text = new TextEncoder();
		const parts = [new Uint8Array(new Uint32Array([names.length]).buffer)];
		for (const name of names) {
			const file = this.files.get(name), title = text.encode(name);
			parts.push(new Uint8Array(new Uint32Array([title.length]).buffer), title, new Uint8Array(new Uint32Array([file.size]).buffer), file.bytes.slice(0, file.size));
		}
		const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
		let at = 0;
		for (const part of parts) { all.set(part, at); at += part.length; }
		return all;
	}
	static restore(bytes) {
		const files = new MemoryFiles(), view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		let at = 4;
		for (let i = 0; i < view.getUint32(0, true); i++) {
			const length = view.getUint32(at, true); at += 4;
			const name = new TextDecoder().decode(bytes.subarray(at, at + length)); at += length;
			const size = view.getUint32(at, true); at += 4;
			files.files.set(name, { bytes: bytes.slice(at, at + size), size }); at += size;
		}
		return files;
	}
}

/**
 * The imports. `files` is a backing, `mount` the directory the engine sees, such as "/knotrail".
 * `watch` is told every call that changes or flushes a file: (what, name).
 */
export function wasi(files, { mount = "/knotrail", memory, watch = () => {} } = {}) {
	const view = () => new DataView(memory().buffer);
	const bytes = (at, length) => new Uint8Array(memory().buffer, at, length);
	const text = (at, length) => new TextDecoder().decode(bytes(at, length));
	const open = new Map(); // fd -> { name, at, append } or { directory: true }
	// SQLite for WASI locks a database with a directory beside it, such as "graph.lock". These are
	// kept here and not in the backing: a lock belongs to the instance that took it, and one that a
	// closed tab left behind would lock everybody out.
	const locks = new Set();
	let next = 4;
	const inodes = new Map();
	const inode = (name) => inodes.get(name) ?? (inodes.set(name, inodes.size + 2), inodes.size + 1);
	const now = () => BigInt(Date.now()) * 1000000n;
	/** A path below the mount, as a name. "" is the directory itself. */
	const named = (at, length) => text(at, length).replace(/^(\.\/)+/, "").replace(/^\.$/, "").replace(/\/+$/, "");
	const stat = (at, type, size, ino) => {
		const v = view();
		v.setBigUint64(at, 1n, true); v.setBigUint64(at + 8, BigInt(ino), true); v.setUint8(at + 16, type);
		v.setBigUint64(at + 24, 1n, true); v.setBigUint64(at + 32, BigInt(size), true);
		for (const time of [40, 48, 56]) v.setBigUint64(at + time, now(), true);
		return OK;
	};
	const vectors = (iovs, count, each) => {
		let done = 0;
		for (let i = 0; i < count; i++) {
			const at = view().getUint32(iovs + 8 * i, true), length = view().getUint32(iovs + 8 * i + 4, true);
			const moved = each(bytes(at, length));
			done += moved;
			if (moved < length) break;
		}
		return done;
	};
	return {
		clock_time_get: (_id, _precision, at) => (view().setBigUint64(at, BigInt(Math.round(performance.now() * 1e6)), true), OK),
		environ_sizes_get: (count, size) => (view().setUint32(count, 0, true), view().setUint32(size, 0, true), OK),
		environ_get: () => OK,
		random_get: (at, length) => (globalThis.crypto.getRandomValues(bytes(at, length)), OK),
		proc_exit: () => { throw new Error("The engine stopped."); },
		// Nobody else has the files, so nothing waits. Each subscription is answered at once.
		poll_oneoff: (subscriptions, events, count, done) => {
			for (let i = 0; i < count; i++) {
				const v = view(), event = events + 32 * i;
				bytes(event, 32).fill(0);
				v.setBigUint64(event, v.getBigUint64(subscriptions + 48 * i, true), true);
				v.setUint8(event + 10, v.getUint8(subscriptions + 48 * i + 8));
			}
			view().setUint32(done, count, true);
			return OK;
		},
		fd_prestat_get: (fd, at) => {
			if (fd !== 3) return EBADF;
			view().setUint8(at, 0); view().setUint32(at + 4, new TextEncoder().encode(mount).length, true);
			return OK;
		},
		fd_prestat_dir_name: (fd, at, length) => (fd === 3 ? (bytes(at, length).set(new TextEncoder().encode(mount).subarray(0, length)), OK) : EBADF),
		fd_fdstat_get: (fd, at) => {
			const type = fd < 3 ? CHARACTER : fd === 3 || open.get(fd)?.directory ? DIR : open.has(fd) ? FILE : 0;
			if (!type) return EBADF;
			bytes(at, 24).fill(0);
			view().setUint8(at, type);
			view().setUint16(at + 2, open.get(fd)?.append ? APPEND : 0, true);
			view().setBigUint64(at + 8, 0xffffffffffffffffn, true); view().setBigUint64(at + 16, 0xffffffffffffffffn, true);
			return OK;
		},
		fd_fdstat_set_flags: (fd, flags) => (open.has(fd) ? ((open.get(fd).append = !!(flags & APPEND)), OK) : EBADF),
		fd_filestat_get: (fd, at) => {
			if (fd === 3 || open.get(fd)?.directory) return stat(at, DIR, 0, 1);
			const file = open.get(fd);
			return file ? stat(at, FILE, files.size(file.name), inode(file.name)) : fd < 3 ? stat(at, CHARACTER, 0, 0) : EBADF;
		},
		fd_filestat_set_size: (fd, size) => {
			const file = open.get(fd);
			if (!file || file.directory) return EBADF;
			files.truncate(file.name, Number(size)); watch("truncate", file.name);
			return OK;
		},
		path_filestat_get: (fd, _flags, path, length, at) => {
			const name = named(path, length);
			if (name === "" || locks.has(name)) return stat(at, DIR, 0, 1);
			return files.exists(name) ? stat(at, FILE, files.size(name), inode(name)) : ENOENT;
		},
		path_filestat_set_times: () => OK,
		path_open: (fd, _dirflags, path, length, oflags, _base, _inheriting, fdflags, opened) => {
			const name = named(path, length);
			if (name.includes("/")) return ENOENT;
			if (name === "") {
				open.set(next, { directory: true });
			} else {
				if (oflags & O_DIRECTORY) return files.exists(name) ? ENOTDIR : ENOENT;
				if (files.exists(name) && oflags & O_CREAT && oflags & O_EXCL) return EEXIST;
				if (!files.exists(name)) {
					if (!(oflags & O_CREAT)) return ENOENT;
					files.create(name); watch("create", name);
				}
				if (oflags & O_TRUNC) { files.truncate(name, 0); watch("truncate", name); }
				open.set(next, { name, at: 0, append: !!(fdflags & APPEND) });
			}
			view().setUint32(opened, next++, true);
			return OK;
		},
		path_readlink: () => EINVAL,
		path_create_directory: (fd, path, length) => {
			const name = named(path, length);
			if (locks.has(name) || files.exists(name)) return EEXIST;
			locks.add(name);
			return OK;
		},
		path_remove_directory: (fd, path, length) => (locks.delete(named(path, length)) ? OK : ENOENT),
		// A new repository is written beside its name and gets the name once it is complete.
		path_rename: (_from, path, length, _to, next, nextLength) => {
			const name = named(path, length), to = named(next, nextLength);
			if (!files.exists(name)) return ENOENT;
			files.rename(name, to); watch("rename", to);
			for (const file of open.values()) if (file.name === name) file.name = to;
			return OK;
		},
		path_unlink_file: (fd, path, length) => {
			const name = named(path, length);
			if (!files.exists(name)) return ENOENT;
			files.remove(name); watch("remove", name);
			return OK;
		},
		fd_close: (fd) => (open.delete(fd) ? OK : EBADF),
		fd_seek: (fd, offset, whence, at) => {
			const file = open.get(fd);
			if (!file || file.directory) return EBADF;
			const from = [0, file.at, files.size(file.name)][whence];
			file.at = from + Number(offset);
			view().setBigUint64(at, BigInt(file.at), true);
			return OK;
		},
		fd_read: (fd, iovs, count, done) => {
			const file = open.get(fd);
			if (!file) return EBADF;
			if (file.directory) return EISDIR;
			view().setUint32(done, vectors(iovs, count, (into) => { const n = files.read(file.name, into, file.at); file.at += n; return n; }), true);
			return OK;
		},
		fd_write: (fd, iovs, count, done) => {
			if (fd < 3) return (view().setUint32(done, vectors(iovs, count, (from) => from.length), true), OK);
			const file = open.get(fd);
			if (!file || file.directory) return EBADF;
			const wrote = vectors(iovs, count, (from) => {
				if (file.append) file.at = files.size(file.name);
				const n = files.write(file.name, from, file.at); file.at += n; return n;
			});
			watch("write", file.name);
			view().setUint32(done, wrote, true);
			return OK;
		},
		// SQLite flushes a file before it relies on it, and the directory after it removed a journal.
		fd_sync: (fd) => {
			const file = open.get(fd);
			if (!file && fd !== 3) return EBADF;
			files.flush(file?.name); watch("sync", file?.name ?? ".");
			return OK;
		},
		fd_readdir: (fd, at, length, cookie, used) => {
			if (fd !== 3 && !open.get(fd)?.directory) return ENOTDIR;
			const names = files.names().sort(), out = bytes(at, length);
			let filled = 0;
			for (let i = Number(cookie); i < names.length && filled < length; i++) {
				const name = new TextEncoder().encode(names[i]), entry = new Uint8Array(24 + name.length), v = new DataView(entry.buffer);
				v.setBigUint64(0, BigInt(i + 1), true); v.setBigUint64(8, BigInt(inode(names[i])), true);
				v.setUint32(16, name.length, true); v.setUint8(20, FILE);
				entry.set(name, 24);
				const part = entry.subarray(0, length - filled);
				out.set(part, filled); filled += part.length;
			}
			view().setUint32(used, filled, true);
			return OK;
		},
	};
}
/**
 * Run a command-line program once over a backing, as a shell would: a new process each time, which
 * knows nothing but its arguments and the files.
 */
export async function command(module, files, args): Promise<{ code: number; out: string; err: string }> {
	let instance;
	const memory = () => instance.exports.memory, view = () => new DataView(memory().buffer);
	const words = args.map((word) => new TextEncoder().encode(word + "\0")), said = { 1: [], 2: [] };
	const imports = wasi(files, { mount: "/", memory });
	const write = imports.fd_write;
	Object.assign(imports, {
		args_sizes_get: (count, size) => (view().setUint32(count, words.length, true), view().setUint32(size, words.reduce((sum, w) => sum + w.length, 0), true), OK),
		args_get: (list, at) => {
			words.forEach((word, i) => { view().setUint32(list + 4 * i, at, true); new Uint8Array(memory().buffer, at, word.length).set(word); at += word.length; });
			return OK;
		},
		proc_exit: (code) => { throw { exit: code }; },
		fd_write: (fd, iovs, count, done) => {
			if (fd !== 1 && fd !== 2) return write(fd, iovs, count, done);
			let size = 0;
			for (let i = 0; i < count; i++) {
				const at = view().getUint32(iovs + 8 * i, true), length = view().getUint32(iovs + 8 * i + 4, true);
				said[fd].push(new Uint8Array(memory().buffer, at, length).slice()); size += length;
			}
			view().setUint32(done, size, true);
			return OK;
		},
	});
	const made = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: imports });
	instance = made.instance ?? made;
	let code = 0;
	try { instance.exports._start(); } catch (stop) { if (stop?.exit === undefined) throw stop; code = stop.exit; }
	const text = (parts) => { const decoder = new TextDecoder(); return parts.map((p) => decoder.decode(p, { stream: true })).join("") + decoder.decode(); };
	return { code, out: text(said[1]), err: text(said[2]) };
}
/** Load the engine over a backing. Returns what the site's engine.ts returns. */
export async function load(module, files, options = {}): Promise<(input: string) => unknown> {
	let instance;
	const imports = wasi(files, { ...options, memory: () => instance.exports.memory });
	const made = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: imports });
	instance = made.instance ?? made; // bytes give both, a compiled module gives the instance
	instance.exports._initialize?.();
	const engine = instance.exports;
	return (input) => {
		const bytes = new TextEncoder().encode(input);
		const at = engine.input(bytes.length);
		new Uint8Array(engine.memory.buffer, at, bytes.length).set(bytes);
		const length = engine.play();
		return JSON.parse(new TextDecoder().decode(new Uint8Array(engine.memory.buffer, engine.output(), length)));
	};
}
