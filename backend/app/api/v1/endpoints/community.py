from fastapi import APIRouter
from app.models.schemas import PostCreate

router = APIRouter()

@router.get("/posts", summary="Get Community Posts & Reels")
def get_posts():
    return [
        {
            "id": "p1",
            "author_name": "Dr. Ramesh Verma",
            "author_avatar": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
            "author_role": "Expert",
            "title": "Alert: Preventing Yellow Rust Outbreaks in Early Rabi Wheat",
            "content": "Due to recent unseasonal morning humidity across Punjab & Haryana, farmers are advised to inspect leaf undersides for yellow powdery pustules...",
            "image_url": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80",
            "post_type": "post",
            "likes_count": 142,
            "comments_count": 28,
            "created_at": "2 hours ago"
        },
        {
            "id": "p2",
            "author_name": "Rajesh Patel",
            "author_avatar": "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80",
            "author_role": "Farmer",
            "title": "Drip Irrigation Setup Demo in Organic Vegetables",
            "content": "Watch how we reduced water consumption by 40% using automated solar drip valves!",
            "image_url": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
            "post_type": "reel",
            "likes_count": 310,
            "comments_count": 45,
            "created_at": "5 hours ago"
        }
    ]

@router.get("/experts", summary="Get Verified Experts Directory")
def get_experts():
    return [
        {
            "id": "exp1",
            "name": "Dr. Ramesh Verma",
            "specialty": "Plant Pathology & Fungal Control",
            "experience": "18+ Years",
            "rating": 4.95,
            "avatar": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
            "available_for_consultation": True
        },
        {
            "id": "exp2",
            "name": "Dr. Sunita Deshmukh",
            "specialty": "Organic Soil Chemistry & Bio-Fertilizers",
            "experience": "14 Years",
            "rating": 4.88,
            "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
            "available_for_consultation": True
        }
    ]
