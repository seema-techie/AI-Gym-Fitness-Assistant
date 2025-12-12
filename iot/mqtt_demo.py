import time
import paho.mqtt.client as mqtt

BROKER = "broker.hivemq.com"
TOPIC = "ai_gym/demo/resistance"

client = mqtt.Client()
client.connect(BROKER, 1883, 60)

for level in [3,4,5]:
    msg = f"set_resistance:{level}"
    client.publish(TOPIC, msg)
    print("Published", msg)
    time.sleep(1)

client.disconnect()
