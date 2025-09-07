import { useEffect, useRef } from "react";
import type { Subtopic } from "@shared/schema";

interface ProgressChartProps {
  subtopics: (Subtopic & { resources: any[] })[];
}

export default function ProgressChart({ subtopics }: ProgressChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<any>(null);

  useEffect(() => {
    const loadChart = async () => {
      const { Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } = await import('chart.js');
      Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

      const canvas = canvasRef.current;
      if (!canvas) return;

      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const completedData = subtopics.map(subtopic => {
        const completedResources = subtopic.resources.filter(r => r.completed).length;
        return Math.round((completedResources / subtopic.resources.length) * 100);
      });

      chartInstanceRef.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: subtopics.map(s => s.title.substring(0, 20) + '...'),
          datasets: [{
            label: 'Progress (%)',
            data: completedData,
            backgroundColor: 'rgba(99, 102, 241, 0.6)',
            borderColor: 'rgba(99, 102, 241, 1)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                color: 'rgb(156, 163, 175)'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                color: 'rgb(156, 163, 175)'
              },
              grid: {
                color: 'rgba(156, 163, 175, 0.1)'
              }
            },
            x: {
              ticks: {
                color: 'rgb(156, 163, 175)',
                maxRotation: 45
              },
              grid: {
                color: 'rgba(156, 163, 175, 0.1)'
              }
            }
          }
        }
      });
    };

    loadChart();

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [subtopics]);

  return (
    <div className="chart-container">
      <canvas ref={canvasRef} data-testid="progress-chart" />
    </div>
  );
}
