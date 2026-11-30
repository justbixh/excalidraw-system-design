# Excalidraw System Design

A flat, single-colour icon library for sketching backend architecture in Excalidraw.

![All icons in the library](docs/preview.svg)

Problem: Excalidraw's default library has no system design components like database, Redis, cache, Kafka, server, user, load balancer, API gateway, and so on. Other tools like Eraser have them. I want to fill that gap for myself and share it with the community

Every icon is built from Excalidraw's own shapes (rectangles, ellipses and lines), so you can recolour, resize and edit any part of it after you place it.

## Installation

Download [`system-design.excalidrawlib`](dist/system-design.excalidrawlib), or from the terminal:

```sh
curl -LO https://raw.githubusercontent.com/justbixh/excalidraw-system-design/main/dist/system-design.excalidrawlib
```

Then open the Library panel in Excalidraw, choose **Open** from its menu, and select the file. You can also drop the file onto the canvas.

It works on excalidraw.com, in the desktop app, and in the Excalidraw plugins for Obsidian and VS Code. The icons are dark ink on a transparent background, made for Excalidraw's default light canvas.

## Editing and adding icons?

[CONTRIBUTING.md](CONTRIBUTING.md) covers the details.

## License
MIT
