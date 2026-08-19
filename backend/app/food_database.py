def create_food(
    category,
    ingredients,
    cooking_method,
    fat_level,
    serving_size,
):
    return {
        "category": category,
        "ingredients": ingredients,
        "cookingMethod": cooking_method,
        "visibleFatLevel": fat_level,
        "servingSize": serving_size,
    }


FOOD_DATABASE = {
    # ======================
    # Red Meat
    # ======================
    "Beef Hotpot": create_food(
        "Red Meat",
        ["Beef", "Tofu", "Mushroom", "Vegetables", "Broth"],
        "Hotpot",
        "High",
        "350 g",
    ),

    "Steak": create_food(
        "Red Meat",
        ["Beef"],
        "Grilled",
        "Medium",
        "200 g",
    ),

    "Roast Beef": create_food(
        "Red Meat",
        ["Beef"],
        "Roasted",
        "Medium",
        "180 g",
    ),

    "Lamb Chop": create_food(
        "Red Meat",
        ["Lamb"],
        "Grilled",
        "High",
        "180 g",
    ),

    "Pork Chop": create_food(
        "Red Meat",
        ["Pork"],
        "Grilled",
        "Medium",
        "180 g",
    ),

    "Barbecue Pork": create_food(
        "Red Meat",
        ["Pork", "Barbecue Sauce"],
        "Barbecue",
        "High",
        "150 g",
    ),

    # ======================
    # Poultry
    # ======================
    "Chicken Breast": create_food(
        "Poultry",
        ["Chicken Breast"],
        "Steamed",
        "Low",
        "150 g",
    ),

    "Roast Chicken": create_food(
        "Poultry",
        ["Chicken"],
        "Roasted",
        "Medium",
        "180 g",
    ),

    "Fried Chicken": create_food(
        "Poultry",
        ["Chicken", "Flour", "Cooking Oil"],
        "Deep Fried",
        "High",
        "200 g",
    ),

    "Chicken Curry": create_food(
        "Poultry",
        ["Chicken", "Curry Sauce"],
        "Stewed",
        "Medium",
        "250 g",
    ),

    "Chicken Rice": create_food(
        "Poultry",
        ["Chicken", "Rice"],
        "Boiled",
        "Medium",
        "300 g",
    ),

    # ======================
    # Seafood
    # ======================
    "Salmon": create_food(
        "Seafood",
        ["Salmon"],
        "Grilled",
        "Medium",
        "180 g",
    ),

    "Tuna": create_food(
        "Seafood",
        ["Tuna"],
        "Raw",
        "Low",
        "150 g",
    ),

    "Shrimp": create_food(
        "Seafood",
        ["Shrimp"],
        "Boiled",
        "Low",
        "150 g",
    ),

    "Crab": create_food(
        "Seafood",
        ["Crab"],
        "Steamed",
        "Low",
        "200 g",
    ),

    "Sashimi": create_food(
        "Seafood",
        ["Raw Fish"],
        "Raw",
        "Low",
        "180 g",
    ),

    # ======================
    # Rice & Noodles
    # ======================
    "White Rice": create_food(
        "Rice & Noodles",
        ["Rice"],
        "Boiled",
        "Low",
        "200 g",
    ),

    "Fried Rice": create_food(
        "Rice & Noodles",
        ["Rice", "Egg", "Vegetables", "Cooking Oil"],
        "Stir Fried",
        "Medium",
        "250 g",
    ),

    "Ramen": create_food(
        "Rice & Noodles",
        ["Noodles", "Broth"],
        "Boiled",
        "Medium",
        "350 g",
    ),

    "Pho": create_food(
        "Rice & Noodles",
        ["Rice Noodles", "Broth", "Meat", "Herbs"],
        "Boiled",
        "Low",
        "350 g",
    ),

    "Instant Noodles": create_food(
        "Rice & Noodles",
        ["Instant Noodles", "Seasoning"],
        "Processed",
        "High",
        "120 g",
    ),

    "Nasi Lemak": create_food(
        "Rice & Noodles",
        ["Coconut Rice", "Anchovies", "Egg", "Sambal"],
        "Traditional",
        "High",
        "350 g",
    ),

    "Char Kway Teow": create_food(
        "Rice & Noodles",
        ["Rice Noodles", "Shrimp", "Egg", "Sauce"],
        "Stir Fried",
        "High",
        "300 g",
    ),

    # ======================
    # Vegetables
    # ======================
    "Salad": create_food(
        "Vegetables",
        ["Lettuce", "Tomato", "Cucumber"],
        "Raw",
        "Low",
        "180 g",
    ),

    "Broccoli": create_food(
        "Vegetables",
        ["Broccoli"],
        "Steamed",
        "Low",
        "150 g",
    ),

    "Spinach": create_food(
        "Vegetables",
        ["Spinach"],
        "Boiled",
        "Low",
        "150 g",
    ),

    "Seaweed Salad": create_food(
        "Vegetables",
        ["Seaweed"],
        "Raw",
        "Low",
        "150 g",
    ),

    "Mixed Vegetables": create_food(
        "Vegetables",
        ["Mixed Vegetables"],
        "Steamed",
        "Low",
        "200 g",
    ),

    # ======================
    # Fast Food
    # ======================
    "Hamburger": create_food(
        "Fast Food",
        ["Beef", "Bread", "Cheese", "Sauce"],
        "Grilled",
        "High",
        "250 g",
    ),

    "Pizza": create_food(
        "Fast Food",
        ["Bread", "Cheese", "Tomato Sauce"],
        "Baked",
        "High",
        "300 g",
    ),

    "Hot Dog": create_food(
        "Fast Food",
        ["Sausage", "Bread", "Sauce"],
        "Processed",
        "High",
        "180 g",
    ),

    "French Fries": create_food(
        "Fast Food",
        ["Potato", "Cooking Oil", "Salt"],
        "Deep Fried",
        "High",
        "180 g",
    ),

    "Fried Calamari": create_food(
        "Fast Food",
        ["Squid", "Flour", "Cooking Oil"],
        "Deep Fried",
        "High",
        "180 g",
    ),

    # ======================
    # Desserts
    # ======================
    "Cake": create_food(
        "Dessert",
        ["Flour", "Sugar", "Egg", "Butter"],
        "Baked",
        "Medium",
        "120 g",
    ),

    "Ice Cream": create_food(
        "Dessert",
        ["Milk", "Cream", "Sugar"],
        "Frozen",
        "High",
        "100 g",
    ),

    "Donut": create_food(
        "Dessert",
        ["Flour", "Sugar", "Cooking Oil"],
        "Deep Fried",
        "High",
        "100 g",
    ),

    "Cheesecake": create_food(
        "Dessert",
        ["Cheese", "Sugar", "Egg", "Crust"],
        "Baked",
        "High",
        "120 g",
    ),

    # ======================
    # Drinks
    # ======================
    "Milk Tea": create_food(
        "Drink",
        ["Tea", "Milk", "Sugar"],
        "Mixed",
        "Medium",
        "500 ml",
    ),

    "Soft Drink": create_food(
        "Drink",
        ["Carbonated Water", "Sugar"],
        "Processed",
        "Low",
        "330 ml",
    ),

    "Fruit Juice": create_food(
        "Drink",
        ["Fruit", "Water"],
        "Blended",
        "Low",
        "300 ml",
    ),
}