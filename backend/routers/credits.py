from fastapi import APIRouter, Depends
import store
from routers.auth import _verify_token

router = APIRouter(prefix="/credits", tags=["credits"])


@router.get("")
async def get_credits(current_user: dict = Depends(_verify_token)):
    user_jobs = [j for j in store._jobs.values() if j["user_id"] == current_user["id"] and j["status"] == "done"]
    transactions = [
        {
            "amount": 50,
            "type": "credit",
            "description": "Signup bonus",
            "created_at": current_user["created_at"],
        }
    ] + [
        {
            "amount": -j["credits_used"],
            "type": "debit",
            "description": f"Job {j['job_id']} — {j['task_description'][:40]}",
            "created_at": j["completed_at"] or j["created_at"],
        }
        for j in user_jobs
    ]
    return {"balance": current_user["credits"], "transactions": transactions}


@router.post("/purchase")
async def purchase_credits(current_user: dict = Depends(_verify_token)):
    return {
        "message": "Payment integration coming soon. Contact us for early access credits.",
        "checkout_url": None,
    }
