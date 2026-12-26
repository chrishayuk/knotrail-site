//! Compare every board with a plain solver that shares no code with the demo.
use sudoku::{Board, Game, Stop};

fn peers(a: usize, b: usize) -> bool {
    a != b && (a / 9 == b / 9 || a % 9 == b % 9 || (a / 27 == b / 27 && a % 9 / 3 == b % 9 / 3))
}
/// Keep crossing out until nothing changes. None if the givens contradict each other.
fn plain(board: &Board) -> Option<Vec<u16>> {
    let mut can: Vec<u16> = board.iter().map(|d| if *d == 0 { 1022 } else { 1 << d }).collect();
    let units: Vec<Vec<usize>> = (0..9)
        .flat_map(|i| [(0..9).map(|j| i * 9 + j).collect(), (0..9).map(|j| j * 9 + i).collect(), (0..9).map(|j| i / 3 * 27 + i % 3 * 3 + j / 3 * 9 + j % 3).collect()])
        .collect();
    loop {
        let before = can.clone();
        for a in 0..81 {
            if can[a].count_ones() == 1 {
                for b in 0..81 {
                    if peers(a, b) {
                        can[b] &= !can[a];
                    }
                }
            }
            if can[a] == 0 {
                return None;
            }
        }
        for unit in &units {
            for digit in 1..=9 {
                let places: Vec<_> = unit.iter().filter(|c| can[**c] & 1 << digit != 0).collect();
                match places[..] {
                    [] => return None,
                    [cell] => can[*cell] = 1 << digit,
                    _ => {}
                }
            }
        }
        if can.contains(&0) {
            return None;
        }
        if can == before {
            return Some(can);
        }
    }
}
fn agrees(game: &mut Game, now: &mut Board, next: Board) -> bool {
    let shown = |g: &Game| (0..81).map(|c| g.square(c).can).collect::<Vec<_>>();
    let before = shown(game);
    match (game.set(next), plain(&next)) {
        (Ok(()), Some(can)) => {
            assert_eq!(shown(game), can, "{next:?}");
            for c in 0..81 {
                assert!(!game.because(c).contains(&c));
            }
            *now = next;
            true
        }
        (Err(Stop::Clash { .. }), None) => {
            assert_eq!(shown(game), before, "a refusal changed the board");
            false
        }
        (engine, plain) => panic!("{engine:?} but {plain:?} for {next:?}"),
    }
}
#[test]
fn every_board_equals_a_plain_solver() {
    let (mut taken, mut refused, mut seed) = (0, 0, 7u64);
    let mut random = |n: u64| {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (seed >> 33) % n
    };
    for _ in 0..6 {
        let (mut game, mut now) = (Game::new().unwrap(), [0; 81]);
        for _ in 0..120 {
            let mut next = now;
            let cell = random(81) as usize;
            next[cell] = if now[cell] != 0 || random(5) == 0 { 0 } else { random(9) as u8 + 1 };
            if agrees(&mut game, &mut now, next) { taken += 1 } else { refused += 1 }
        }
    }
    assert!(taken > 100 && refused > 100, "{taken} taken, {refused} refused");
}
#[test]
fn going_back_runs_nothing() {
    let mut game = Game::new().unwrap();
    let mut board = [0; 81];
    board[0] = 5;
    game.set(board).unwrap();
    board[40] = 5;
    game.set(board).unwrap();
    assert!(game.last.ran > 0);
    board[40] = 0;
    game.set(board).unwrap();
    assert_eq!(game.last.ran, 0);
}
