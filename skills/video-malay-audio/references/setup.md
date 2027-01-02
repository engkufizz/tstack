# Installing the voice model

Tiny-TTS lives in `D:\Tengku\Tiny-TTS` (set `TINY_TTS_HOME` for another place): `model\` from https://huggingface.co/Scicom-intl/Tiny-TTS and `venv\`. It needs about 250 MB, runs on the CPU, and works offline after installation. The licence of the weights is Apache 2.0; the makers call it a research preview with no warranty.

To install it again, after the user agrees to the download:

1. Create the folder and a virtual environment with `python -m venv --system-site-packages venv` (the system Python has torch, scipy and faster-whisper).
2. In the venv: `pip install soundfile phonemizer-fork espeakng-loader huggingface_hub truststore faster-whisper scipy torch`.
3. Download with `huggingface_hub.snapshot_download("Scicom-intl/Tiny-TTS", revision="9ead9b0c1d67386d8ba3f388bac7ce143866509b", allow_patterns=["tinytts/*", "lexicon/*", "xl/pytorch/*"], local_dir="model")`. Call `truststore.inject_into_ssl()` first, because antivirus on this PC re-signs HTTPS. That revision is the one that was read and tested; read the code again before using a newer one.

The speech check uses the `faster-whisper` model `small` from the Hugging Face cache. If it is missing, `make` cannot check the lines.
