from fastapi.security import OAuth2PasswordBearer

# Points to the login endpoint that issues tokens
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
