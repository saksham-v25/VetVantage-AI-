import os
import time
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec
from sentence_transformers import SentenceTransformer

load_dotenv()

PINECONE_API_KEY = os.environ.get("PINECONE_API_KEY")
INDEX_NAME = "vetvantage-index"

def init_pinecone():
    if not PINECONE_API_KEY or PINECONE_API_KEY == "YOUR_PINECONE_API_KEY_HERE":
        print("ERROR: Please set a valid PINECONE_API_KEY in backend/.env")
        return None, None

    pc = Pinecone(api_key=PINECONE_API_KEY)
    
    # Check if index exists or create it
    existing_indexes = [index_info["name"] for index_info in pc.list_indexes()]
    if INDEX_NAME not in existing_indexes:
        print(f"Creating index '{INDEX_NAME}'...")
        pc.create_index(
            name=INDEX_NAME,
            dimension=384, # For all-MiniLM-L6-v2
            metric="cosine",
            spec=ServerlessSpec(cloud="aws", region="us-east-1")
        )
        while not pc.describe_index(INDEX_NAME).status['ready']:
            time.sleep(1)
            print("Waiting for index to be ready...")
            
    return pc, pc.Index(INDEX_NAME)

def seed_database():
    pc, index = init_pinecone()
    if not index:
        return

    print("Loading embedding model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')

    # 100 Diverse Dog Profiles for Semantic Matcher
    import random
    random.seed(42) # For reproducible but unique profiles
    
    breeds = [
        "Golden Retriever", "Border Collie", "French Bulldog", "German Shepherd", "Poodle", 
        "Beagle", "Rottweiler", "Yorkshire Terrier", "Boxer", "Dachshund", 
        "Siberian Husky", "Great Dane", "Doberman Pinscher", "Australian Shepherd", "Corgi",
        "Shih Tzu", "Pug", "Chihuahua", "Pitbull Mix", "Greyhound"
    ]
    
    energy_levels = [
        "Couch potato who loves to cuddle.",
        "Low energy, happy with short daily walks.",
        "Moderate energy, enjoys standard daily exercise and play.",
        "Active companion who loves long walks or jogging.",
        "Extremely high energy, needs a big yard and a job to do.",
        "Energetic bursts but settles down nicely indoors."
    ]
    
    sociability = [
        "Loves every human and animal they meet.",
        "Velcro dog that bonds deeply to one primary person.",
        "A bit shy at first but warms up quickly.",
        "Independent and aloof, appreciates their personal space.",
        "Great with older kids but prefers a quieter home.",
        "Excellent family dog, very patient with toddlers."
    ]
    
    quirks = [
        "Suffers from minor separation anxiety in apartments.",
        "Very vocal - will 'talk' to you all day.",
        "Loves water and will try to swim in any puddle.",
        "A notorious blanket thief and bed hog.",
        "Highly intelligent and knows several impressive tricks.",
        "Has a strong prey drive, so absolutely no cats allowed.",
        "Gentle giant who doesn't realize their own size.",
        "Will constantly bring you their favorite squeaky toy."
    ]

    pets = []
    
    # Generate 100 unique profiles
    for i in range(1, 101):
        breed = random.choice(breeds)
        e = random.choice(energy_levels)
        s = random.choice(sociability)
        q = random.choice(quirks)
        
        desc = f"{e} {s} {q}"
        
        pets.append({
            "id": f"dog-{i}",
            "name": f"Doggo_{i}",
            "species": "Dog",
            "breed": breed,
            "desc": desc
        })

    # Mock Veterinary Manual Snippets for RAG (FR-6)
    vet_snippets = [
        {"id": "vet-1", "topic": "Chocolate Toxicity", "desc": "Chocolate contains theobromine, which is toxic to dogs. Symptoms include vomiting, diarrhea, rapid breathing, and seizures. Immediate veterinary care is required."},
        {"id": "vet-2", "topic": "Flea Treatment", "desc": "Topical flea treatments should be applied monthly. If a pet develops a rash at the application site, wash it off with mild dish soap and consult a vet before applying a different brand."},
        {"id": "vet-3", "topic": "Ear Infections", "desc": "Dark, crumbly discharge resembling coffee grounds in a pet's ear is usually a sign of ear mites or a yeast infection. It is not an immediate emergency but requires medicated drops from a veterinarian."},
        {"id": "vet-4", "topic": "Dietary Indiscretion", "desc": "If a dog eats something unusual and has mild diarrhea but is otherwise acting normally and drinking water, you can monitor at home for 24 hours. Feed a bland diet of boiled chicken and rice."},
        {"id": "vet-5", "topic": "Lethargy", "desc": "Severe lethargy, especially accompanied by pale gums or unresponsiveness, is a critical emergency indicative of internal bleeding or shock."}
    ]

    print("Generating embeddings and preparing Pinecone records...")
    
    records = []
    
    # Process Pets
    for pet in pets:
        embedding = model.encode(pet["desc"]).tolist()
        records.append({
            "id": pet["id"],
            "values": embedding,
            "metadata": {
                "type": "pet_profile",
                "name": pet["name"],
                "species": pet["species"],
                "breed": pet["breed"],
                "text": pet["desc"]
            }
        })
        
    # Process Vet Snippets
    for snippet in vet_snippets:
        embedding = model.encode(snippet["desc"]).tolist()
        records.append({
            "id": snippet["id"],
            "values": embedding,
            "metadata": {
                "type": "vet_manual",
                "topic": snippet["topic"],
                "text": snippet["desc"]
            }
        })

    print("Upserting records to Pinecone...")
    index.upsert(vectors=records)
    print("Database seeding complete!")

if __name__ == "__main__":
    seed_database()
