//! Scales that learn how much one coin weighs. A badly built program teaches them
//! something wrong, a second calculation finds that out, and they learn again. Knotrail's
//! own repository and sessions keep all of it. Nothing here stores anything itself.
pub mod coins;
mod web;

use coins::{basket, Bits, Build, Coins, COUNT, SCALES, WEIGHS};
use knotrail::{
    compute::{tables::Failed, Budget, Evolution, Options, Refusal, Sessions, Trust, Unadmitted, Unmade, Unopened},
    ordered2::{commit, Durability, Failure, Graph, Repository, Store, Verify},
    Error, Pin,
};
use std::{path::Path, sync::Arc};

const FILE: &str = "scales.db";
const MAIN: &str = "main";
const SAVED: &str = "scales";
/// Where a save keeps the graphs that were learned again.
const REPLACED: &str = "knotrail/replaced/";
/// Bytes of results that the file may hold.
const ROOM: u64 = 8 << 20;
pub const MOST: u64 = 100;
const OPTIONS: Options = Options { operations: 10_000, ..Options::DEFAULT };

/// Why something did not happen, in the words of whoever refused.
#[derive(Debug)]
pub struct Stop(pub String);
macro_rules! told {
    ($($error:ty),*) => {$(impl From<$error> for Stop {
        fn from(e: $error) -> Self {
            Self(format!("{e:?}"))
        }
    })*};
}
told!(&str, Error, Failure, Failed, Refusal<String>, Unopened<String>, Unmade<String>, Unadmitted, std::io::Error);

/// A graph that was learned, and what it says one coin weighs.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Learned {
    pub graph: Pin,
    pub grams: f64,
}
pub struct Scales {
    repository: Repository,
    sessions: Arc<Sessions<Bits>>,
    store: Store<'static>,
    evolution: Evolution<Coins>,
}
/// Every graph up to this one, the first one first.
fn history(store: &Store<'_>, tip: Pin) -> Result<Vec<Learned>, Stop> {
    let (mut all, mut next) = (vec![], Some(tip));
    while let Some(pin) = next {
        let graph = Graph::open(store, pin)?;
        all.push(Learned { graph: pin, grams: graph.edge(WEIGHS)?.weight });
        next = graph.parents()?.first().copied();
    }
    all.reverse();
    Ok(all)
}
impl Scales {
    /// Go on with what is in this directory, or begin there, with this build of the program.
    pub fn open(dir: &Path, build: Build) -> Result<Self, Stop> {
        let file = dir.join(FILE);
        let is_new = !file.try_exists()?;
        let mut repository = match is_new {
            true => Repository::create(&file, Durability::Device)?,
            false => Repository::open(&file, Durability::Device)?,
        };
        if is_new {
            let first = commit(&Store::new(), &[], &coins::graph()?)?;
            repository.publish(MAIN, &first, &[])?;
        }
        let mut store = repository.load(Verify::Now)?;
        let sessions = Arc::new(Sessions::of(&mut repository, Bits, ROOM)?);
        let first = repository.head(MAIN)?.ok_or("there is no branch main")?;
        let evolution = match sessions.open_evolution(&repository, SAVED, Coins(build), &mut store, OPTIONS)? {
            Some(evolution) => evolution,
            None => Evolution::new(Coins(build), &Graph::open(&store, first)?, OPTIONS)?,
        };
        Ok(Self { repository, sessions, store, evolution })
    }
    pub fn baskets(&self) -> u64 {
        self.evolution.session().ticks()
    }
    pub fn trust(&self) -> Trust {
        self.evolution.trust()
    }
    /// Weigh one more basket and learn from it. False if Knotrail refuses that because
    /// what was learned before is in doubt.
    pub fn weigh(&mut self) -> Result<bool, Stop> {
        let tick = self.baskets();
        if tick >= MOST {
            return Err("that is enough baskets for a picture".into());
        }
        let (coins, grams) = basket(tick);
        match self.evolution.observe(&mut self.store, [(COUNT, coins::Value::Number(coins)), (SCALES, coins::Value::Number(grams))]) {
            Ok(_) => Ok(true),
            Err(Refusal::Doubtful) => Ok(false),
            Err(other) => Err(other.into()),
        }
    }
    pub fn save(&mut self) -> Result<(), Stop> {
        Ok(self.sessions.save_evolution(&mut self.repository, SAVED, &mut self.evolution)?)
    }
    /// Write a checkpoint. Then have a program that was built well learn everything again
    /// from what the scales were told, and compare. True if the two are the same. If they
    /// are not, that is saved, and no restart forgets it.
    pub fn check(&mut self) -> Result<bool, Stop> {
        self.save()?;
        let made = self.evolution.checkpoint(&self.store, &Bits)?;
        self.sessions.save_evolution_checkpoint(&mut self.repository, SAVED, &mut self.evolution, &made)?;
        let log = self.sessions.log(&self.repository, SAVED)?.ok_or("there is no log")?;
        let entry = log.entries().last().ok_or("the log is empty")?.number();
        let mut apart = self.repository.load(Verify::Now)?;
        let receipt = log.verify_evolution(entry, Coins(Build::Good), &Bits, &mut apart, OPTIONS, Budget::UNLIMITED)?;
        let is_same = receipt.finding.is_none();
        self.evolution.admit(&receipt)?;
        self.save()?;
        Ok(is_same)
    }
    /// Learn every graph again from what the scales were told. Only the save makes it count.
    pub fn learn_again(&mut self) -> Result<u64, Stop> {
        let again = loop {
            let again = self.evolution.learn_again(&mut self.store)?;
            if again.is_complete() {
                break again;
            }
            if again.done == again.ticks {
                return Err("something has no place in the new graphs".into());
            }
        };
        self.save()?;
        Ok(again.done)
    }
    /// The graphs that count now, the first one first.
    pub fn learned(&self) -> Result<Vec<Learned>, Stop> {
        history(&self.store, self.evolution.session().revision())
    }
    /// Those that were learned again, each history from the file, by its branch.
    pub fn replaced(&self) -> Result<Vec<(String, Vec<Learned>)>, Stop> {
        let store = self.repository.load(Verify::Now)?;
        let old = self.repository.branches()?.into_iter().filter(|(name, _)| name.starts_with(REPLACED));
        old.map(|(name, tip)| Ok((name, history(&store, tip)?))).collect()
    }
}
