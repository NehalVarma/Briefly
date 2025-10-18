import requests
from config import get_settings

settings = get_settings()

def generate_summary_mistral(content: str, summary_type: str, feedback: str = "") -> str:
    """
    Generate summary using Mistral AI API
    """
    if not settings.mistral_api_key:
        # Fallback to simple summarization if no API key
        return generate_simple_summary(content, summary_type)
    
    try:
        # Choose model based on summary type
        model = "codestral-mamba-latest" if summary_type == "code" else "open-mistral-nemo"
        
        # Create prompt based on type
        prompts = {
            "code": f"Summarize the following code, explaining what it does, key functions, and logic:\n\n{content}",
            "research": f"Provide a concise summary of this research paper, including main findings and conclusions:\n\n{content}",
            "documentation": f"Summarize this documentation, highlighting key features and important information:\n\n{content}",
            "text": f"Provide a clear and concise summary of the following text:\n\n{content}"
        }
        
        prompt = prompts.get(summary_type, prompts["text"])
        
        if feedback:
            prompt += f"\n\nUser feedback for improvement: {feedback}"
        
        headers = {
            "Authorization": f"Bearer {settings.mistral_api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": model,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.7,
            "max_tokens": 1000
        }
        
        response = requests.post(
            "https://api.mistral.ai/v1/chat/completions",
            headers=headers,
            json=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            return result["choices"][0]["message"]["content"]
        else:
            print(f"Mistral API error: {response.status_code}")
            return generate_simple_summary(content, summary_type)
            
    except Exception as e:
        print(f"Error calling Mistral API: {e}")
        return generate_simple_summary(content, summary_type)

def generate_simple_summary(content: str, summary_type: str) -> str:
    """
    Fallback simple summarization when Mistral API is not available
    """
    sentences = content.split('.')
    summary_length = min(5, len(sentences))
    summary = '. '.join(sentences[:summary_length])
    
    prefix = {
        "code": "Code Summary: ",
        "research": "Research Summary: ",
        "documentation": "Documentation Summary: ",
        "text": "Summary: "
    }
    
    return f"{prefix.get(summary_type, 'Summary: ')}{summary}."
