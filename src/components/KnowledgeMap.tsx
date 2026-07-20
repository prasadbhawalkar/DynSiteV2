import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { getThemeClasses } from '../utils/themeUtils';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  group?: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  value?: number;
}

interface Props {
  data: {
    nodes: Node[];
    links: Link[];
  };
  height?: number;
  theme?: string;
}

export const KnowledgeMap: React.FC<Props> = ({ data, height = 500, theme = 'light' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const { knowledgeMapBg, knowledgeMapLabelColor, knowledgeMapLinkColor } = getThemeClasses(theme);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const width = svgRef.current.clientWidth;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const simulation = d3.forceSimulation<Node>(data.nodes)
      .force("link", d3.forceLink<Node, Link>(data.links).id(d => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", knowledgeMapLinkColor)
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(data.links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt((d as Link).value || 1));

    const node = svg.append("g")
      .attr("stroke", theme === 'retro' ? '#1a1a1a' : '#fff')
      .attr("stroke-width", 1.5)
      .selectAll("circle")
      .data(data.nodes)
      .join("circle")
      .attr("r", 8)
      .attr("fill", d => d3.schemeCategory10[(d as Node).group || 0])
      .call(drag(simulation) as any);

    node.append("title")
      .text(d => (d as Node).name);

    const labels = svg.append("g")
      .selectAll("text")
      .data(data.nodes)
      .join("text")
      .text(d => (d as Node).name)
      .attr("font-size", "12px")
      .attr("dx", 12)
      .attr("dy", 4)
      .attr("font-weight", theme === 'retro' ? 'bold' : 'normal')
      .attr("font-family", theme === 'retro' ? 'monospace' : 'sans-serif')
      .attr("fill", knowledgeMapLabelColor);

    simulation.on("tick", () => {
      link
        .attr("x1", d => ((d as Link).source as Node).x!)
        .attr("y1", d => ((d as Link).source as Node).y!)
        .attr("x2", d => ((d as Link).target as Node).x!)
        .attr("y2", d => ((d as Link).target as Node).y!);

      node
        .attr("cx", d => (d as Node).x!)
        .attr("cy", d => (d as Node).y!);

      labels
        .attr("x", d => (d as Node).x!)
        .attr("y", d => (d as Node).y!);
    });

    function drag(sim: d3.Simulation<Node, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) sim.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: any) {
        if (!event.active) sim.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag<SVGCircleElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
      simulation.stop();
    };
  }, [data, height, knowledgeMapLabelColor, knowledgeMapLinkColor, theme]);

  return (
    <div className={`w-full overflow-hidden ${knowledgeMapBg}`}>
      <svg 
        ref={svgRef} 
        className="w-full" 
        style={{ height }}
      />
    </div>
  );
};
