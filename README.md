# Excalidraw System Design

A flat, single-colour icon library for sketching backend architecture in Excalidraw.

![All icons in the library](docs/preview.svg)

Excalidraw ships without the basic shapes architecture diagrams need. This library adds them: servers, databases, queues, load balancers and gateways, protocols such as REST, gRPC and SSE, and marks for common technologies like Kafka, Redis and PostgreSQL. Every icon is built from Excalidraw's own shapes (rectangles, ellipses and lines), so you can recolour, resize and edit any part of it after you place it.

## Installation

Download [`system-design.excalidrawlib`](dist/system-design.excalidrawlib), or from the terminal:

```sh
curl -LO https://raw.githubusercontent.com/justbixh/excalidraw-system-design/main/dist/system-design.excalidrawlib
```

Then open the Library panel in Excalidraw, choose **Open** from its menu, and select the file. You can also drop the file onto the canvas.

It works on excalidraw.com, in the desktop app, and in the Excalidraw plugins for Obsidian and VS Code. The icons are dark ink on a transparent background, made for Excalidraw's default light canvas.

## Icons

| Group | Icons |
|---|---|
| Clients | User, Phone, Web Client |
| Compute | Server (3 styles), Container, Docker, Docker (current), Kubernetes, K3s, Cron Job, Linux, Spring Boot, Go |
| Networking and APIs | Load Balancer, Nginx, REST, gRPC, SSE, WebSocket, Auth Service |
| Messaging | Message Queue (2 styles), Pub/Sub, Kafka, RabbitMQ, Amazon SQS, MQTT |
| Data | Database, PostgreSQL, MySQL, MongoDB, Cassandra (2 styles), CouchDB, Redis, Redis (current), Elasticsearch, Amazon S3 |
| Observability | OpenTelemetry, Alert |
| AI | AI, Claude, Claude Code |
| Cloud and code | AWS, GitHub |

Items with more than one style are numbered in the Library panel (Server, Server 2, Server 3).

## Sources and licenses

The library is MIT licensed (see [LICENSE](LICENSE)). The icons are built from open icon data, and the product marks belong to their owners:

- Most technology marks are paths from [Simple Icons](https://simpleicons.org) (CC0 1.0), converted to Excalidraw shapes. Docker, Redis and AWS use the version 9 drawings, and "(current)" items use the newer ones.
- Generic glyphs (Container, Server, Database, Worker and similar) come from [Lucide](https://lucide.dev) (ISC license, Copyright (c) Lucide Contributors).
- gRPC comes from [Devicon](https://devicon.dev) (MIT).
- The Message Queue, Pub/Sub, Load Balancer, REST, SSE and User icons are drawn for this library.

Product names and logos are trademarks of their respective owners. They are included only so diagrams can identify the technology.

## Editing and adding icons

Every icon is a named frame on one board, [`logos-mono.excalidraw.md`](logos-mono.excalidraw.md), drawn on a dark canvas. Open it in the Obsidian Excalidraw plugin, change it, save it, and run `npm run build` to update the library. [CONTRIBUTING.md](CONTRIBUTING.md) covers the details. [`backup/board.excalidraw.md`](backup/board.excalidraw.md) is the earlier hand-drawn pastel set, kept as a backup.

## License

MIT
