//! Compare both games with plain answers that share no code with them.
use games::{adder::{Adder, SUM}, maze::{Maze, EXIT, SIDE, SQUARES}};

fn random(seed: &mut u64, n: u64) -> u64 {
    *seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    (*seed >> 33) % n
}
#[test]
fn it_adds_every_pair_of_numbers() {
    let mut adder = Adder::new().unwrap();
    for step in 0..256u64 {
        // A scattered order, so that many switches change at once.
        let both = step * 77 % 256;
        adder.set(std::array::from_fn(|i| both >> i & 1 == 1)).unwrap();
        let sum: u64 = SUM.iter().enumerate().map(|(i, id)| u64::from(adder.is_on(*id)) << i).sum();
        assert_eq!(sum, both % 16 + both / 16);
    }
}
#[test]
fn only_the_gates_that_a_switch_reaches_run() {
    let mut adder = Adder::new().unwrap();
    let seven = [true, true, true, false, false, false, false, false];
    let mut eight = seven;
    eight[4] = true;
    adder.set(seven).unwrap();
    adder.set(eight).unwrap();
    assert_eq!(adder.ran, [10, 11, 22, 23, 24, 32, 33, 34, 42, 43]);
    adder.set(seven).unwrap();
    assert!(adder.ran.is_empty());
}
/// Flood the maze from the way out.
fn plain(walls: &[bool; SQUARES]) -> Vec<Option<u32>> {
    let mut steps = vec![None; SQUARES];
    let (mut edge, mut far) = (vec![EXIT], 0);
    while !edge.is_empty() {
        let mut next = vec![];
        for at in edge {
            if steps[at].is_some() || walls[at] {
                continue;
            }
            steps[at] = Some(far);
            for to in 0..SQUARES {
                if (to / SIDE).abs_diff(at / SIDE) + (to % SIDE).abs_diff(at % SIDE) == 1 {
                    next.push(to);
                }
            }
        }
        (edge, far) = (next, far + 1);
    }
    steps
}
#[test]
fn every_maze_equals_a_plain_flood() {
    let (mut maze, mut walls, mut seed) = (Maze::new().unwrap(), [false; SQUARES], 5);
    let mut closed = 0;
    for _ in 0..400 {
        let at = random(&mut seed, SQUARES as u64 - 1) as usize;
        walls[at] = random(&mut seed, 5) < 2;
        maze.set(walls).unwrap();
        let expected = plain(&walls);
        assert_eq!((0..SQUARES).map(|at| maze.steps(at)).collect::<Vec<_>>(), expected);
        closed += usize::from(expected[0].is_none() && !walls[0]);
    }
    assert!(closed > 5, "{closed} mazes without a way out");
}
#[test]
fn taking_a_wall_away_again_runs_nothing() {
    let mut maze = Maze::new().unwrap();
    let mut walls = [false; SQUARES];
    walls[40] = true;
    maze.set(walls).unwrap();
    assert!(maze.last.ran > 0);
    maze.set([false; SQUARES]).unwrap();
    assert_eq!(maze.last.ran, 0);
}
