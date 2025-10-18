from pymongo import MongoClient
from config import get_settings

settings = get_settings()

client = MongoClient(settings.database_url)
db = client.briefly

# Collections
users_collection = db.users
summaries_collection = db.summaries
files_collection = db.files
