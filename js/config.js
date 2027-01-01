// Address of the deployed judge (see worker/README.md). Empty means the fixed rules decide.
export const JUDGE_URL = '';
export const MODEL = 'onnx-community/whisper-base';
export const LIBRARY = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5';
export const MAX_SECONDS = 60;
export const SAMPLE = 'assets/example-fake.mp3'; // a ready-made fake clip for visitors who have none
// The face model for videos. Pinned version, served from a public CDN.
export const FACE = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/';
