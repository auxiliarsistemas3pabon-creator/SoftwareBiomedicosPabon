# users/normalizers/text.py

def normalize_text(value:str) -> str:
    return " ".join(value.split()).strip()

def normalize_email(value:str) -> str:
    return value.strip().lower()

def normalize_username(value:str) -> str:
    return value.strip()
