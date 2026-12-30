# EDUAI Image Hybrid — I07-r1 experimental

Image Studio and Diseño Pro expose an explicitly selected hosted FLUX.2 Klein 4B route via existing Pollinations credentials and normal capability/usage checks. The route is excluded from automatic provider ordering, requests exactly one image and never substitutes another model. A missing credential, provider failure or invalid image is reported instead of silently falling back. No added subscription, environment key, database migration, or service is required. Provider quota/billing still applies.

The V16 Kaggle pilot completed 52/52 images using the open-weight checkpoint black-forest-labs/FLUX.2-klein-4B at revision e7b7dc27f91deacad38e78976d1f2b499d76a294. Single AI review: 7/12 replay cases fully corrected, 8/12 improved; 20 new paired requests raw 8/20 complete vs guided 13/20; no change of diffusion weights or independent promotion. This hosted route requests the same public model ID, but neither its revision nor bitwise reproducibility is certified. The local prompt policy generalizes the explicit constraint guidance from I07; its effectiveness on new requests requires separate evaluation. No claim of a trained custom checkpoint or exact deployment is made.

Production Dell is not sized for the evaluated CUDA pipeline (pilot peak VRAM 7.804 GiB; peak working memory ~26.9 GiB). For exact local serving, use a qualified GPU worker with an authenticated endpoint, pinned revision and inference config; compare a fresh independent bank before enabling automatic routing. Keep existing providers and deterministic visual tools for exact text, counts and technical diagrams.

Provider documentation: https://gen.pollinations.ai/docs/tag/image ; open model card: https://huggingface.co/black-forest-labs/FLUX.2-klein-4B .
