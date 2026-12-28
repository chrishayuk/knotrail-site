//! What /recovery on knotrail.org shows. Each call is a process of its own, and
//! scripts/record-recovery.mjs kills it or damages its file between two of them.
use restart::{shop::STEPS, Stop, Till, ROOM};
use std::{io::Write, path::Path};

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}
/// Say it at once, since this process may be stopped in the next moment.
fn say(line: String) -> Result<(), Stop> {
    println!("{line}");
    std::io::stdout().flush().map_err(Stop::from)
}
fn run(told: &[&str]) -> Result<(), Stop> {
    match told {
        // One day after the other, each saved before the next begins.
        ["days", dir, until] => {
            let mut till = Till::open(Path::new(dir), ROOM)?;
            let until = until.parse()?;
            while till.days() < until {
                till.next_day()?;
                till.save()?;
                say(format!(r#"{{"saved":{}}}"#, till.days()))?;
            }
            Ok(())
        }
        ["look", dir] => {
            let till = Till::open(Path::new(dir), ROOM)?;
            let (here, lost) = till.here();
            say(format!(r#"{{"days":{},"here":{here},"lost":{lost}}}"#, till.days()))
        }
        ["ask", dir, day] => {
            let mut till = Till::open(Path::new(dir), ROOM)?;
            let (answer, work) = till.ask(day.parse()?)?;
            let ran: usize = work.ran.iter().sum();
            say(format!(
                r#"{{"shelf":{},"total":{},"provenance":"{}","ran":{ran},"restored":{},"days":{},"steps":{}}}"#,
                answer.shelf, answer.total, hex(&answer.provenance), work.restored, till.days(), STEPS.len()
            ))
        }
        #[cfg(feature = "recover")]
        ["recover", from, to] => {
            use knotrail::ordered2::Repository;
            let (_, done) = Repository::recover(&Path::new(from).join("shop.db"), &Path::new(to).join("shop.db"))?;
            say(format!(r#"{{"segments":{},"parts":{},"left_out":{}}}"#, done.segments, done.parts, done.left_out))
        }
        _ => Err(Stop(format!("not a call: {told:?}"))),
    }
}
fn main() {
    let told: Vec<String> = std::env::args().skip(1).collect();
    if let Err(Stop(why)) = run(&told.iter().map(String::as_str).collect::<Vec<_>>()) {
        eprintln!("{why}");
        std::process::exit(1);
    }
}
