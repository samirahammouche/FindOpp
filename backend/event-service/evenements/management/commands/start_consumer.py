import json
import os
import time

import pika
from django.core.management.base import BaseCommand
from django.db import OperationalError, close_old_connections
from pika.exceptions import AMQPConnectionError

from evenements.models import Evenement, StatutEvenement

ALLOWED_STATUS = {
    StatutEvenement.APPROUVEE.value,
    StatutEvenement.REJETEE.value,
}


class Command(BaseCommand):
    help = "Lance le consommateur RabbitMQ (moderation des evenements)"

    def handle(self, *args, **kwargs):
        self.queue = os.getenv("RABBITMQ_QUEUE", "event_moderation")
        while True:
            try:
                self.consume()
            except AMQPConnectionError:
                self.stdout.write("RabbitMQ indisponible, nouvelle tentative dans 5 s...")
                time.sleep(5)

    def consume(self):
        credentials = pika.PlainCredentials(
            os.getenv("RABBITMQ_USER", "guest"),
            os.getenv("RABBITMQ_PASS", "guest"),
        )
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(
                host=os.getenv("RABBITMQ_HOST", "localhost"),
                port=int(os.getenv("RABBITMQ_PORT", "5672")),
                credentials=credentials,
            )
        )
        channel = connection.channel()
        channel.queue_declare(queue=self.queue, durable=True)
        channel.basic_qos(prefetch_count=1)
        channel.basic_consume(queue=self.queue, on_message_callback=self.process)
        self.stdout.write("En attente de messages...")
        channel.start_consuming()

    def process(self, ch, method, properties, body):
        try:
            data = json.loads(body)
            event_id = int(data["event_id"])
            status = data["status"]
        except (ValueError, KeyError, TypeError):
            self.stdout.write(f"Message invalide ignore : {body!r}")
            ch.basic_ack(delivery_tag=method.delivery_tag)
            return

        if status not in ALLOWED_STATUS:
            self.stdout.write(f"Statut refuse : {status!r}")
            ch.basic_ack(delivery_tag=method.delivery_tag)
            return

        try:
            close_old_connections()
            updated = Evenement.objects.filter(
                pk=event_id, statut=StatutEvenement.EN_ATTENTE
            ).update(statut=status)
        except OperationalError:
            self.stdout.write("Base indisponible : le message est remis en file")
            time.sleep(2)
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
            return

        if updated:
            self.stdout.write(f"Evenement {event_id} -> {status}")
        else:
            self.stdout.write(f"Evenement {event_id} ignore (introuvable ou pas EN_ATTENTE)")
        ch.basic_ack(delivery_tag=method.delivery_tag)
