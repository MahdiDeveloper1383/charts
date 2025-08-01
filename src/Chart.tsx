import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ChartPoint, MultiPoint, Props, SinglePoint } from './types/Chart';

const Chart: React.FC<Props> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const isMultiSeries = Array.isArray(data[0][1]);

    const margin = { top: 20, right: 30, bottom: 30, left: 40 };
    const width = 500 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll("*").remove(); // Clear previous

    const svg = d3
      .select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain(d3.extent(data, d => d[0]) as [number, number])
      .range([0, width]);

    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    let yMin: number = Infinity;
    let yMax: number = -Infinity;

    data.forEach(d => {
      const val = d[1];
      if (Array.isArray(val)) {
        val.forEach(v => {
          if (v != null) {
            yMin = Math.min(yMin, v);
            yMax = Math.max(yMax, v);
          }
        });
      } else if (val != null) {
        yMin = Math.min(yMin, val);
        yMax = Math.max(yMax, val);
      }
    });

    const y = d3.scaleLinear().domain([yMin, yMax]).range([height, 0]);
    svg.append("g").call(d3.axisLeft(y));

    if (!isMultiSeries) {
      const filtered = (data as SinglePoint[]).filter(d => d[1] !== null);
      const line = d3.line<SinglePoint>()
        .x(d => x(d[0]))
        .y(d => y(d[1]!));

      svg.append("path")
        .datum(filtered)
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("d", line);

      const focus = svg.append('circle')
        .attr("r", 4)
        .attr("fill", "steelblue")
        .style("display", "none");

      const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "white")
        .style("border", "1px solid #ccc")
        .style("padding", "5px")
        .style("border-radius", "5px")
        .style("display", "none");

      svg.append('rect')
        .attr('width', width)
        .attr('height', height)
        .style('fill', 'none')
        .style("pointer-events", "all")
        .on("mousemove", function (event) {
          const [xm] = d3.pointer(event);
          const x0 = x.invert(xm);

          // Find nearest point
          const bisect = d3.bisector((d: SinglePoint) => d[0]).left;
          const i = bisect(filtered, x0);
          const d = filtered[Math.min(i, filtered.length - 1)]; // Prevent out-of-bounds error

          if (d) {
            focus.attr("cx", x(d[0])).attr("cy", y(d[1]!)).style("display", "block");

            tooltip
              .style("display", "block")
              .style("left", `${event.pageX + 10}px`)
              .style("top", `${event.pageY - 28}px`)
              .html(`⏱ Time: ${d[0]}<br/>📈 Value: ${d[1]}`);
          }
        })
        .on("mouseleave", () => {
          tooltip.style("display", "none");
          focus.style("display", "none");
        });
    } else {
      const colors = ["blue", "green", "red"];

      [0, 1, 2].forEach(i => {
        const series = (data as MultiPoint[])
          .map(d => {
            const val = d[1][i];
            return val != null ? [d[0], val] as [number, number] : null;
          })
          .filter((d): d is [number, number] => d !== null);

        const line = d3.line<[number, number]>()
          .x(d => x(d[0]))
          .y(d => y(d[1]));

        svg.append("path")
          .datum(series)
          .attr("fill", "none")
          .attr("stroke", colors[i])
          .attr("stroke-width", 2)
          .attr("d", line);
      });
      
    }
  }, [data]);

  return <svg ref={svgRef}></svg>;
};

export default Chart;