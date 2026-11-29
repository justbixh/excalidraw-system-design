# excalidraw-system-design

Hand-drawn system design icons for [Excalidraw](https://excalidraw.com): databases, caches, queues, load balancers, users and the rest of the usual backend building blocks.

Every icon is drawn from plain Excalidraw shapes (rectangles, ellipses, lines, arrows, text). There are no logos and no embedded images, so the icons pick up Excalidraw's sketchy style and you can recolor or edit any part. Each icon comes in as one group with an editable name label underneath.

## Icons

Colors follow the category, so a diagram reads at a glance.

| Category | Icons |
|---|---|
| Compute (blue) | Server, Container, Function, Worker, Cron Job, Microservice, Cluster |
| Data stores (green) | Database, Cache, Object Storage, Search Index, Data Warehouse, Key-Value Store |
| Messaging (yellow) | Message Queue, Event Stream, Pub/Sub |
| Networking (purple) | Load Balancer, API Gateway, CDN, DNS, Firewall, Auth Service, Internet, Boundary (VPC / Region) |
| Actors (red) | User, Web Client, Mobile Client, External API |
| Observability (orange) | Metrics, Logs, Alert, Tracing |

There are also labeled icons for common technologies. Each one is a drawing of what the product does with the product's name underneath. They are not official logos.

| Category | Technologies |
|---|---|
| Compute | Docker, Kubernetes, AWS Lambda |
| Data stores | PostgreSQL, MySQL, MongoDB, Cassandra, DynamoDB, Redis, Memcached, Elasticsearch, Amazon S3, Snowflake, BigQuery |
| Messaging | Kafka, RabbitMQ, Amazon SQS, Amazon SNS |
| Networking | Nginx |
| Observability | Prometheus, Grafana, Jaeger |

## Import into Excalidraw

1. Download [`dist/system-design.excalidrawlib`](dist/system-design.excalidrawlib).
2. In Excalidraw, open the **Library** panel (book icon, top right).
3. Click the **⋯** menu in the panel, choose **Open**, and pick the file.
   You can also drag the file straight onto the canvas.
4. Drag any icon onto the canvas. Double-click the label to rename it ("Database" → "orders-db").

This works on excalidraw.com and in apps that use Excalidraw's library format, such as the Obsidian Excalidraw plugin.

## Contributing

Icons are generated from [`scripts/generate.mjs`](scripts/generate.mjs), and you can also edit or draw them by hand in Excalidraw (`icons/<Name>.excalidraw`). To add or change one, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
