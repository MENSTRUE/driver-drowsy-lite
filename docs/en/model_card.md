# Day 58 DriverDrowsy Lite: Model Card & Evaluation

## Intended use
Research prototype for eye state on an eye crop. Not a safety system and not a drowsiness detector.

## Data and split
MRL Eyes 2018_01, 84,827 clean images, 37 subjects, subject-disjoint split.

| split | subjects | images | closed_ratio |
|---|---|---|---|
| test | 6 | 12904 | 0.4856 |
| train | 25 | 59420 | 0.4944 |
| val | 6 | 12503 | 0.5012 |

## Validation comparison
| model | macro_f1 | balanced_accuracy | recall_closed |
|---|---|---|---|
| tiny_cnn | 0.9553 | 0.9553 | 0.9639 |
| mobilenet_v3_small | 0.9327 | 0.9327 | 0.9726 |
| hog_logreg | 0.8612 | 0.8621 | 0.7860 |
| majority | 0.3328 | 0.5000 | 0.0000 |

Champion: `tiny_cnn` (temperature 1.510, threshold 0.555)

CNN > HOG baseline (validation): **True**

## Held-out test
| metric | value |
|---|---|
| accuracy | 0.9824 |
| balanced_accuracy | 0.9826 |
| macro_f1 | 0.9824 |
| precision_closed | 0.9763 |
| recall_closed | 0.9877 |
| roc_auc | 0.9987 |
| ece | 0.0093 |

95% CI macro-F1 (subject bootstrap): 0.9447 - 0.9875

![Evaluation](../../assets/plots/03_test_evaluation.png)

## ONNX
0.18 MB, median 0.22 ms (CPU), agreement 100.0000%

## Limitations
- Single dataset; no external evaluation.
- Few test subjects.
- Requires an eye crop; eye localisation is not evaluated.
- Robustness perturbations are synthetic.
- PERCLOS and drowsiness detection are not evaluated.
- Verify the dataset licence at the original source before redistribution.