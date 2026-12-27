/** What a demo keeps in this browser: one piece of bytes under a name, in IndexedDB. A write is one transaction, so a page that closes during it leaves the piece from before. The browser may clear it. */
const database = (name: string) => new Promise<IDBDatabase>((done, failed) => {
	const request = indexedDB.open(name, 1);
	request.onupgradeneeded = () => request.result.createObjectStore("files");
	request.onsuccess = () => done(request.result);
	request.onerror = () => failed(request.error);
});
const ended = (tx: IDBTransaction) => new Promise<void>((done, failed) => { tx.oncomplete = () => done(); tx.onerror = tx.onabort = () => failed(tx.error); });

export async function read(name: string): Promise<Uint8Array | undefined> {
	const db = await database(name), request = db.transaction("files").objectStore("files").get("all");
	return new Promise((done, failed) => { request.onsuccess = () => { db.close(); done(request.result); }; request.onerror = () => failed(request.error); });
}
export async function write(name: string, bytes: Uint8Array): Promise<void> {
	const db = await database(name), tx = db.transaction("files", "readwrite", { durability: "strict" });
	tx.objectStore("files").put(bytes, "all");
	await ended(tx); db.close();
}
export async function clear(name: string): Promise<void> {
	const db = await database(name), tx = db.transaction("files", "readwrite");
	tx.objectStore("files").delete("all");
	await ended(tx); db.close();
}
