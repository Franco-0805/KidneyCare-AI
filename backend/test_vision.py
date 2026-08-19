from transformers import AutoProcessor
from transformers import Qwen2_5_VLForConditionalGeneration

MODEL_NAME = "Qwen/Qwen2.5-VL-3B-Instruct"

print("Loading processor...")

processor = AutoProcessor.from_pretrained(MODEL_NAME)

print("Loading Model")

model = Qwen2_5_VLForConditionalGeneration.from_pretrained(
    MODEL_NAME,
    torch_dtype="auto",
    device_map="auto"
)

print("Model loaded successfully!")