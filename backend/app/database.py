from pymongo import MongoClient

MONGO_URI = "mongodb+srv://seemasaud2012_db_user:Seema12345@cluster0.urvywpp.mongodb.net/fitness_db?retryWrites=true&w=majority"


client = MongoClient(
    MONGO_URI,
    tls=True,
    tlsAllowInvalidCertificates=True  # FIX SSL ERROR
)

db = client["fitness_db"]

users_collection = db["users"]
workouts_collection = db["workouts"]
diet_collection = db["diet"]
sessions_collection = db["sessions"]

print("MongoDB connected successfully ✅")


