from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class KnowledgeNode:
    id: str
    label: str
    kind: str
    metadata: dict[str, object] = field(default_factory=dict)


@dataclass
class KnowledgeEdge:
    source: str
    target: str
    relation: str


class KnowledgeGraphStore:
    def __init__(self) -> None:
        self.nodes: dict[str, KnowledgeNode] = {}
        self.edges: list[KnowledgeEdge] = []

    def upsert_node(self, node: KnowledgeNode) -> None:
        self.nodes[node.id] = node

    def connect(self, source: str, target: str, relation: str) -> None:
        self.edges.append(KnowledgeEdge(source=source, target=target, relation=relation))

    def related_to(self, node_id: str) -> list[KnowledgeNode]:
        related_ids = {edge.target for edge in self.edges if edge.source == node_id}
        return [self.nodes[target_id] for target_id in related_ids if target_id in self.nodes]


knowledge_graph = KnowledgeGraphStore()
