import json
import os

import pika


def _connection():
    credentials = pika.PlainCredentials(
        os.getenv("RABBITMQ_USER", "guest"),
        os.getenv("RABBITMQ_PASS", "guest"),
    )
    params = pika.ConnectionParameters(
        host=os.getenv("RABBITMQ_HOST", "localhost"),
        port=int(os.getenv("RABBITMQ_PORT", "5672")),
        credentials=credentials,
    )
    return pika.BlockingConnection(params)


def publish_event_status(event_id, status, admin_id):
    queue = os.getenv("RABBITMQ_QUEUE", "event_moderation")
    message = json.dumps(
        {"event_id": event_id, "status": status, "admin_id": admin_id}
    )

    connection = _connection()
    try:
        channel = connection.channel()
        channel.queue_declare(queue=queue, durable=True)
        channel.basic_publish(
            exchange="",
            routing_key=queue,
            body=message,
            properties=pika.BasicProperties(delivery_mode=2),
        )
    finally:
        connection.close()