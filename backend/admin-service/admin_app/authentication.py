from rest_framework_simplejwt.authentication import JWTAuthentication


class ServiceUser:
    """User built only from the JWT claims issued by auth-service."""
    is_authenticated = True
    is_anonymous = False

    def __init__(self, token):
        self.id = self.pk = token.get('user_id')
        self.email = token.get('email')
        self.role = str(token.get('role', '')).upper()
        self.is_staff = self.role == 'ADMIN'

    def __str__(self):
        return self.email or str(self.id)


class StatelessJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        return ServiceUser(validated_token)