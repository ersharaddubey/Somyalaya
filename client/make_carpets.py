import csv
import random

# Carpet categories, materials, and colors for realistic combinations
categories = ["Living Room", "Bedroom", "Office", "Outdoor", "Kids Room", "Traditional", "Modern"]
materials = ["Wool", "Nylon", "Polyester", "Polypropylene", "Cotton", "Jute"]
colors = ["Beige", "Charcoal", "Cream", "Navy Blue", "Crimson", "Emerald Green", "Grey", "Terracotta"]
weaves = ["Hand-Knotted", "Tufted", "Woven", "Shag", "Flatweave"]

# Generate 500 products
products = []
for i in range(1, 501):
    cat = random.choice(categories)
    mat = random.choice(materials)
    col = random.choice(colors)
    wev = random.choice(weaves)
    
    name = f"{col} {wev} {mat} Carpet"
    price = random.randint(2500, 45000) # Price range in INR
    description = f"High-quality {wev.lower()} carpet made from premium {mat.lower()}. Perfect choice for {cat.lower()} decor. Durable and easy to clean."
    stock = random.randint(5, 150)
    
    products.append([name, price, description, f"Carpets > {cat}", stock])

# Write to CSV
with open('carpets_500.csv', mode='w', newline='', encoding='utf-8') as file:
    writer = csv.writer(file)
    # Headers matching your backend keys
    writer.writerow(["name", "price", "description", "category", "stock"])
    writer.writerows(products)

print("Bhai, carpets_500.csv ready ho gayi hai!")