import csv
import random
import datetime
from pathlib import Path

# --- CONFIGURATION ---
INPUT_FILE = "all_updated_names.txt"
OUTPUT_FILE = "car_dataset.csv"
IMAGE_SUBFOLDER = "cars"  # The folder where images are stored

# --- DATA DICTIONARIES FOR REALISM ---
CAR_DB = {
    "bmw": ["3 Series", "5 Series", "M3", "M4", "X5", "X7", "i8", "Z4"],
    "audi": ["A3", "A4", "A6", "Q7", "Q8", "R8", "RS6", "e-tron"],
    "mercedes": ["C-Class", "E-Class", "S-Class", "G-Wagon", "GLE", "AMG GT"],
    "toyota": ["Camry", "Corolla", "RAV4", "Highlander", "Supra", "Prius"],
    "honda": ["Civic", "Accord", "CR-V", "Pilot", "Odyssey", "NSX"],
    "ford": ["Mustang", "F-150", "Explorer", "Bronco", "Escape", "GT"],
    "chevrolet": ["Camaro", "Corvette", "Silverado", "Tahoe", "Malibu"],
    "tesla": ["Model S", "Model 3", "Model X", "Model Y", "Cybertruck"],
    "porsche": ["911", "Cayenne", "Macan", "Taycan", "Panamera"],
    "ferrari": ["488 Pista", "F8 Tributo", "Roma", "SF90 Stradale", "LaFerrari"],
    "lamborghini": ["Huracan", "Aventador", "Urus", "Revuelto"],
    "nissan": ["Altima", "GT-R", "Rogue", "370Z", "Sentra"]
}

DESC_ADJECTIVES = [
    "Pristine", "Well-maintained", "Sporty", "Luxurious", "Reliable", 
    "Vintage", "Powerful", "Economical", "Spacious", "Sleek"
]
DESC_FEATURES = [
    "with low mileage", "featuring leather interior", "with panoramic sunroof",
    "perfect for city driving", "ready for off-road adventures", 
    "with premium sound system", "recently serviced", "garage kept", 
    "with advanced safety features", "fuel efficient hybrid engine"
]

def extract_make_model(filename):
    """
    Analyzes the filename (e.g., 'bmw_image1.jpg') to guess the Make.
    Then picks a random valid Model for that Make.
    """
    name_lower = filename.lower()
    
    selected_make = "Unknown"
    selected_model = "Standard"

    # Check if filename starts with any known car brand
    for make in CAR_DB.keys():
        if make in name_lower:
            selected_make = make.capitalize()
            selected_model = random.choice(CAR_DB[make])
            break
            
    # Fallback if filename is generic
    if selected_make == "Unknown":
        random_make = random.choice(list(CAR_DB.keys()))
        selected_make = random_make.capitalize()
        selected_model = random.choice(CAR_DB[random_make])
        
    return selected_make, selected_model

def calculate_price(make, year):
    """Generates a price that makes sense for the brand and age."""
    base_price = 25000
    
    luxury_brands = ["Bmw", "Audi", "Mercedes", "Tesla", "Porsche"]
    exotic_brands = ["Ferrari", "Lamborghini"]
    
    if make in exotic_brands:
        base_price = 200000
    elif make in luxury_brands:
        base_price = 55000
        
    current_year = datetime.datetime.now().year
    age = current_year - year
    
    if make in exotic_brands:
        depreciation = 0.95 ** age
    else:
        depreciation = 0.88 ** age
        
    final_price = base_price * depreciation
    variance = random.randint(-2000, 2000)
    final_price = max(2000, final_price + variance)
    
    return round(final_price, 2)

def main():
    if not Path(INPUT_FILE).exists():
        print(f"Error: {INPUT_FILE} not found. Ensure it is in the same directory as this script.")
        return

    print("Generating comprehensive car data...")
    
    with open(INPUT_FILE, "r", encoding="utf-8") as f_in, \
         open(OUTPUT_FILE, "w", newline="", encoding="utf-8") as f_out:
        
        image_names = [line.strip() for line in f_in if line.strip()]
        
        headers = ["make", "model", "year", "price", "description", "image"]
        writer = csv.DictWriter(f_out, fieldnames=headers)
        writer.writeheader()
        
        count = 0
        for image_name in image_names:
            make, model = extract_make_model(image_name)
            year = random.randint(2015, 2024)
            price = calculate_price(make, year)
            
            adj = random.choice(DESC_ADJECTIVES)
            feat = random.choice(DESC_FEATURES)
            description = f"{adj} {make} {model} {feat}."
            
            # HERE IS THE CHANGE: PREPEND THE FOLDER NAME
            # We use forward slashes '/' because they are compatible with both Web and Windows paths
            full_path = f"{IMAGE_SUBFOLDER}/{image_name}"
            
            writer.writerow({
                "make": make,
                "model": model,
                "year": year,
                "price": price,
                "description": description,
                "image": full_path
            })
            count += 1
            
    print(f"Success! Generated data for {count} cars.")
    print(f"File saved as: {OUTPUT_FILE}")

if __name__ == "__main__":
    main()