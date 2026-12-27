//! The graph against the same model as a plain loop, with the weights the page fetches.
use inside::{digest, likely, model::Model, program::straight, weights, Story, MOST};
use std::{fs, sync::Arc};

const PROMPT: [usize; 15] = [7454, 2402, 257, 640, 612, 373, 257, 1310, 2576, 3706, 20037, 13, 1375, 6151, 284];
const STRIDE: u64 = 4 + 8 * 8;

fn model() -> Arc<Model> {
    let config = fs::read("../../public/tinystories-1m/config.json").unwrap();
    let tensors = fs::read("../../public/tinystories-1m/model.safetensors").unwrap();
    Arc::new(Model::new(weights::read(&config, &tensors).unwrap(), &tensors))
}
fn tokens() -> Vec<usize> {
    (0..16).map(|i| PROMPT[i % 15]).collect()
}
#[test]
fn the_graph_gives_what_a_plain_loop_gives_and_changes_are_taken_back() {
    let model = model();
    let tokens = tokens();
    let plain = straight(&model, &tokens).unwrap();
    for early in [false, true] {
        let (mut story, first) = Story::new(model.clone(), &tokens, early).unwrap();
        // 68 operations at each of 16 positions, and the scores.
        assert_eq!(first.ran, 16 * STRIDE as usize + 1);
        assert_eq!(first.ran, 1089);
        let scores = story.scores().unwrap().clone();
        assert_eq!(digest(&scores), digest(&plain.scores));
        assert!(MOST >= 64);

        // Every addition with its operands exchanged: 17 at each position.
        let additions: Vec<u64> = (0..16u64).flat_map(|p| [2].into_iter().chain((0..8).flat_map(|layer| [3 + 8 * layer + 4, 3 + 8 * layer + 7])).map(move |offset| 1 + p * STRIDE + offset)).collect();
        assert_eq!(additions.len(), 272);
        for id in &additions {
            let step = story.exchange(*id).unwrap();
            assert_eq!(step.ran, 1, "addition {id}");
            if early {
                assert_eq!(step.examined, 1, "addition {id}");
            }
            assert_eq!(digest(story.scores().unwrap()), digest(&scores), "addition {id}");
        }
        for id in &additions {
            story.exchange(*id).unwrap();
        }
        assert_eq!(digest(story.scores().unwrap()), digest(&scores));

        // Zeros for one feed-forward change the prediction. Giving it back restores every bit.
        let feed = 1 + 15 * STRIDE + 3 + 8 * 3 + 6;
        let off = story.replace(feed, true).unwrap();
        assert!(off.ran > 0 && off.ran < 100, "{}", off.ran);
        assert_ne!(likely(story.scores().unwrap())[0].0, likely(&scores)[0].0);
        story.replace(feed, false).unwrap();
        assert_eq!(digest(story.scores().unwrap()), digest(&scores));

        // One more token runs one more position, and gives what the loop gives for the longer text.
        let next = likely(&scores)[0].0;
        let step = story.append(next).unwrap();
        assert!(step.ran <= STRIDE as usize + 1, "{}", step.ran);
        let mut longer = tokens.clone();
        longer.push(next);
        assert_eq!(digest(story.scores().unwrap()), digest(&straight(&model, &longer).unwrap().scores));
    }
}
