// src/components/FacultyChart.jsx

import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title, Tooltip
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register( CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend );

const facultyColors = {
  'คณะเทคโนโลยีและวิศวกรรมศาสตร์': 'rgba(239, 68, 68, 0.7)', // Red
  'คณะครุศาสตร์': 'rgba(59, 130, 246, 0.7)', // Blue
  'คณะมนุษยศาสตร์และสังคมศาสตร์': 'rgba(249, 115, 22, 0.7)', // Orange
  'คณะวิทยาศาสตร์': 'rgba(234, 179, 8, 0.7)', // Yellow
  'คณะพยาบาลศาสตร์': 'rgba(16, 185, 129, 0.7)', // Green
  'คณะวิทยาการจัดการ': 'rgba(236, 72, 153, 0.7)', // Pink
  'default': 'rgba(156, 163, 175, 0.7)'
};
const facultyBorderColors = {
  'คณะเทคโนโลยีและวิศวกรรมศาสตร์': 'rgb(239, 68, 68)',
  'คณะครุศาสตร์': 'rgb(59, 130, 246)',
  'คณะมนุษยศาสตร์และสังคมศาสตร์': 'rgb(249, 115, 22)',
  'คณะวิทยาศาสตร์': 'rgb(234, 179, 8)',
  'คณะพยาบาลศาสตร์': 'rgb(16, 185, 129)',
  'คณะวิทยาการจัดการ': 'rgb(236, 72, 153)',
  'default': 'rgb(156, 163, 175)'
};

function FacultyChart({ chartData }) {
  const options = {
    indexAxis: 'y', responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'จำนวนผู้ใช้งานแยกตามคณะ', font: { size: 18, family: 'sans-serif', weight: 'bold' }, padding: { top: 10, bottom: 20 } },
      tooltip: { callbacks: { label: (context) => ` จำนวน: ${context.raw} คน` } }
    },
    scales: {
      x: { border: { display: false }, grid: { color: '#E5E7EB' }, ticks: { font: { family: 'sans-serif' } } },
      y: { border: { display: false }, grid: { display: false }, ticks: { font: { family: 'sans-serif' } } }
    },
    elements: { bar: { borderRadius: 5, borderSkipped: 'start', borderWidth: 2 } }
  };
  const data = {
    labels: chartData.map(item => item.faculty),
    datasets: [
      {
        label: 'จำนวนผู้ใช้',
        data: chartData.map(item => item.user_count),
        backgroundColor: chartData.map(item => facultyColors[item.faculty] || facultyColors.default),
        borderColor: chartData.map(item => facultyBorderColors[item.faculty] || facultyBorderColors.default),
        barThickness: 25,
      },
    ],
  };
  return <Bar options={options} data={data} />;
}
export default FacultyChart;