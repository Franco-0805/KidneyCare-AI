from PIL import Image


#mock
def predict_food(image: Image.Image):
    width = image.width

    height = image.height

    ratio = width / height

    if ratio > 1.4:

        return "Pizza"

    elif ratio > 1.0:

        return "Fried Chicken"

    elif ratio > 0.8:

        return "Sushi"

    else:

        return "Salad"