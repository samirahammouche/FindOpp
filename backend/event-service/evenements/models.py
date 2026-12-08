from django.db import models


class StatutEvenement(models.TextChoices):
    # (stored value, displayed text)
    BROUILLON = 'BROUILLON', 'Brouillon'
    EN_ATTENTE = 'EN_ATTENTE', 'En attente'
    APPROUVEE = 'APPROUVEE', 'Approuvée'
    REJETEE = 'REJETEE', 'Rejetée'


class Categorie(models.Model):
    # "id" is not written: Django creates it automatically
    nom = models.CharField(max_length=100)

    def __str__(self):
        return self.nom


class Evenement(models.Model):
    titre = models.CharField(max_length=200)
    description = models.TextField()
    image = models.CharField(max_length=255, blank=True)
    dateCreation = models.DateField(auto_now_add=True)
    dateLimite = models.DateField()
    statut = models.CharField(
        max_length=20,
        choices=StatutEvenement.choices,
        default=StatutEvenement.BROUILLON,
    )
    # The organizer lives in ANOTHER service,
    # so we only keep its id, not a direct link.
    organisateurId = models.PositiveIntegerField()
    # An event has ONE category; a category has many events.
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name='evenements',
    )

    # Optional fields for the detail page (may stay empty)
    lieu = models.CharField(max_length=200, blank=True)
    montant = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    devise = models.CharField(max_length=10, blank=True)
    dateDebut = models.DateField(null=True, blank=True)
    dateFin = models.DateField(null=True, blank=True)
    lienCandidature = models.URLField(max_length=500, blank=True)

    def __str__(self):
        return self.titre