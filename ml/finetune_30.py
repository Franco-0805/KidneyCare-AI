from torchvision.datasets import ImageFolder
from torchvision import transforms
from torch.utils.data import DataLoader
from torchvision.models import (
    mobilenet_v3_small,
    MobileNet_V3_Small_Weights

)
import torch.nn as nn
import torch


device = torch.device(
    "mps" if torch.backends.mps.is_available()
    else "cpu"
)

print("Using device:", device)
# ==========================================
# 1. Image preprocessing
# ==========================================

weights = MobileNet_V3_Small_Weights.DEFAULT
train_transforms =transforms.Compose([
    #随机裁剪在原图的80%-100%
   transforms.RandomResizedCrop(224,scale=(0.8,1.0)),

   transforms.RandomHorizontalFlip(),

   transforms.RandomRotation(10),

   transforms.ColorJitter(
        brightness=0.2,
        contrast=0.2,
        saturation=0.2
    ),

     transforms.ToTensor(),


     transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )

   ])

validation_transform = weights.transforms()
# ==========================================
#2load the dataset 
# ==========================================
train_dataset = ImageFolder(   #自动完成train_dataset.class_to_idx
    root = "dataset_30/train",
    transform= train_transforms
)


validation_dataset = ImageFolder(
    root="dataset_30/validation",
    transform= validation_transform
)


#3.create dataloader
train_loader = DataLoader(
    train_dataset,
    batch_size=16,
    shuffle= True #打乱学习顺序
)

validation_loader = DataLoader(
    validation_dataset,
    batch_size= 16,
    shuffle= False
)

#4.inspect dataset
print("Classes:")
print(train_dataset.classes)
print("\nClass mapping:")
print(train_dataset.class_to_idx)
print("\nTraining images:")
print(len(train_dataset))
print("\nValidation images:")
print(len(validation_dataset))


#5.inspect on one batch
images, labels = next(
    iter(train_loader)
)

print("\nImage batch shape:")
print(images.shape)
print("\nLabel batch shape:")
print(labels.shape)
print("\nLabels:")
print(labels)


#6.load pretrained MobiledNetV3

model = mobilenet_v3_small(
    weights=weights
)



num_classes = len(train_dataset.classes)

model.classifier[3] = nn.Linear(
    in_features= 1024,
    out_features=num_classes
)

model.load_state_dict(
    torch.load(
        "models/food_classifier_30.pth",
        map_location=device
    )
)

#7.freezing the features learned previously
for param in model.features.parameters():
    param.requires_grad = False


# Unfreeze the last 3 feature blocks
for param in model.features[-3:].parameters():
    param.requires_grad = True

model = model.to(device)

#define loss function
criterion = nn.CrossEntropyLoss()

#define optimizer 
optimizer = torch.optim.Adam(
    filter(
        lambda p: p.requires_grad,
        model.parameters()
    ),

    lr=0.0001 #lr is adjusted from 0.001 to 0.0001 while doing fine-tuning
)
print("\nNew classifier:")
print(model.classifier)



#training part ！！！！！
num_epochs = 5

best_validation_accuracy = 0.0 

for epoch in range(num_epochs):
    model.train()

    running_loss = 0.0
    train_correct = 0
    train_total = 0

    for images,labels in train_loader:

        images = images.to(device)
        labels = labels.to(device)

        
        optimizer.zero_grad() #清除掉旧的gradient 

        outputs = model(images)

        loss = criterion(
            outputs,
            labels
        )

        loss.backward() #caculate gradient 

        optimizer.step()

        running_loss += loss.item()

        _, predicted = torch.max(
            outputs,
            1
        )

        train_total += labels.size(0)
        train_correct += (
            predicted == labels
        ).sum().item()

        
    average_loss = (
        running_loss / len(train_loader)

    )

    train_accuracy = (
        100 *
        train_correct /
        train_total
    )

    



# =========================
# Validation
# =========================
    model.eval()# switch to validation mode

    validation_correct = 0
    validation_total = 0

    with torch.no_grad():
        for images, labels in validation_loader:
            images = images.to(device)
            labels = labels.to(device)


            outputs = model(images)

            _, predicted =torch.max(outputs,1)

            validation_total +=(
               labels.size(0))

            validation_correct += (
            predicted == labels).sum().item()

    validation_accuracy = (100 * validation_correct / validation_total)  


    if validation_accuracy > best_validation_accuracy:
    
       best_validation_accuracy = validation_accuracy

       torch.save(
           model.state_dict(),
           "models/food_classifier_30_finetuned.pth"
       )      

       print(
        f"Best model saved! "
        f"Validation Accuracy: "
        f"{best_validation_accuracy:.2f}%")

    print(
    f"Epoch {epoch + 1}/{num_epochs} | "
    f"Loss: {average_loss:.4f} | "
    f"Train Accuracy: "
    f"{train_accuracy:.2f}% | "
    f"Validation Accuracy: "
    f"{validation_accuracy:.2f}%"
)