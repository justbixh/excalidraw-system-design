# Excalidraw System Design

A hand-drawn icon library for sketching backend architecture in Excalidraw.

![An order-processing backend drawn with the library](docs/preview.png)

Excalidraw is great for whiteboard-style architecture diagrams, but it ships without the basic shapes those diagrams need. This library adds them: servers, databases, queues, load balancers, gateways and the rest, plus labeled icons for common technologies like Kafka, Redis and PostgreSQL. Every icon is drawn with Excalidraw's own shapes, so it fits the sketchy style of the rest of your canvas, and you can edit any part of it.

## Installation

Download [`system-design.excalidrawlib`](dist/system-design.excalidrawlib), or from the terminal:

```sh
curl -LO https://raw.githubusercontent.com/justbixh/excalidraw-system-design/main/dist/system-design.excalidrawlib
```

Then open the Library panel in Excalidraw, choose **Open** from its menu, and select the file. You can also drop the file onto the canvas.

It works on excalidraw.com, in the desktop app, and in the Excalidraw plugins for Obsidian and VS Code.

## Icons

| Category | Icons |
|---|---|
| Compute | Server, Container, Function, Worker, Cron Job, Microservice, Cluster |
| Data | Database, Cache, Object Storage, Search Index, Data Warehouse, Key-Value Store |
| Messaging | Message Queue, Event Stream, Pub/Sub |
| Networking | Load Balancer, API Gateway, CDN, DNS, Firewall, Auth Service, Internet, VPC boundary |
| Clients | User, Web Client, Mobile Client, External API |
| Observability | Metrics, Logs, Alert, Tracing |
| Technologies | Docker, Kubernetes, AWS Lambda, PostgreSQL, MySQL, MongoDB, Cassandra, DynamoDB, Redis, Memcached, Elasticsearch, Amazon S3, Snowflake, BigQuery, Kafka, RabbitMQ, Amazon SQS, Amazon SNS, Nginx, Prometheus, Grafana, Jaeger |

Technology icons show what the product does and carry its name. They are not official logos.

The diagram above is in [`docs/preview.excalidraw`](docs/preview.excalidraw). Open it to see how the icons fit together.

## Editing and adding icons

Each icon is an Excalidraw note (`.excalidraw.md`, for the Obsidian Excalidraw plugin) in [`icons/`](icons). Open it, change it, save it, and run `npm run build` to update the library. [CONTRIBUTING.md](CONTRIBUTING.md) covers the details.

## License

MIT
