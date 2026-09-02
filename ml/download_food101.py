from torchvision.datasets import Food101

print("Downloading Food-101 training dataset...")

train_data = Food101(
    root="data",
    split="train",
    download=True
)

print("Downloading Food-101 test dataset...")

test_data = Food101(
    root="data",
    split="test",
    download=True
)

print("Download complete!")

print("Number of training images:", len(train_data))
print("Number of test images:", len(test_data))

print("\nNumber of classes:", len(train_data.classes))

print("\nClasses:")
for i, class_name in enumerate(train_data.classes):
    print(i, class_name)