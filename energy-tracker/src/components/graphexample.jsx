
import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ref, onValue, off } from 'firebase/database';
import { database } from '../firebase';

// 1. Register the modules Chart.js needs
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PowerUsageDashboard = ({ currentLoad, customData }) => {
  const [chartData, setChartData] = useState([]);

  const MOCK_DATABASE_2 = [
    { timestamp: '08:00', usage: 2.0 },
    { timestamp: '10:00', usage: 2.5 },
    { timestamp: '12:00', usage: 5.0 },
    { timestamp: '14:00', usage: 3.8 },
    { timestamp: '16:00', usage: 3.5 },
    { timestamp: '18:00', usage: 6.0 },
    { timestamp: '20:00', usage: 4.8 },
    { timestamp: '22:00', usage: 2.2 },
  ];

  const MOCK_DATABASE_3 = [
    { timestamp: '08:00', usage: 0.8 },
    { timestamp: '10:00', usage: 1.5 },
    { timestamp: '12:00', usage: 3.2 },
    { timestamp: '14:00', usage: 2.8 },
    { timestamp: '16:00', usage: 2.0 },
    { timestamp: '18:00', usage: 4.5 },
    { timestamp: '20:00', usage: 3.5 },
    { timestamp: '22:00', usage: 1.0 },
  ];

  const parseFirebaseEntry = (entry) => {
    if (!entry || typeof entry !== 'object') return null;
    if ('int' in entry && 'pot' in entry) {
      return { timestamp: Number(entry.int), usage: Number(entry.pot) };
    }
    if ('timestamp' in entry && 'usage' in entry) {
      return { timestamp: entry.timestamp, usage: Number(entry.usage) };
    }
    return null;
  };

  const parseFirebaseArrays = (val) => {
    if (!val || typeof val !== 'object') return [];
    if (Array.isArray(val.int) && Array.isArray(val.pot) && val.int.length === val.pot.length) {
      return val.int.map((intVal, index) => ({
        timestamp: Number(intVal),
        usage: Number(val.pot[index])
      }));
    }
    return Object.values(val)
      .map(parseFirebaseEntry)
      .filter(Boolean);
  };

  const formatTimestamp = (timestamp) => {
    const minutes = Number(timestamp);
    if (!isNaN(minutes)) {
      const hours = Math.floor(minutes / 60) % 24;
      const mins = minutes % 60;
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }
    if (typeof timestamp === 'string') {
      return timestamp;
    }
    return '';
  };

  useEffect(() => {
    if (customData) {
      setChartData(customData);
      return;
    }

    if (!currentLoad) {
      setChartData([]);
      return;
    }

    if (currentLoad === 2) {
      setChartData(MOCK_DATABASE_2);
      return;
    }

    if (currentLoad === 3) {
      setChartData(MOCK_DATABASE_3);
      return;
    }

    const loadPath = `load${currentLoad}`;
    const loadRef = ref(database, loadPath);

    const listener = (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const dataArray = parseFirebaseArrays(val)
          .sort((a, b) => {
            const aTs = typeof a.timestamp === 'number' ? a.timestamp : Number(a.timestamp);
            const bTs = typeof b.timestamp === 'number' ? b.timestamp : Number(b.timestamp);
            if (!isNaN(aTs) && !isNaN(bTs)) {
              return aTs - bTs;
            }
            return String(a.timestamp).localeCompare(String(b.timestamp));
          });

        setChartData(dataArray);
      } else {
        setChartData([]);
      }
    };

    onValue(loadRef, listener);
    return () => off(loadRef, 'value', listener);
  }, [currentLoad, customData]);

  const currentData = customData ?? chartData;

  const data = {
    labels: currentData.map(entry => formatTimestamp(entry.timestamp)),
    datasets: [
      {
        label: 'Power Usage (kW)',
        data: currentData.map(entry => entry.usage),
        fill: true,
        borderColor: '#00CB73',
        backgroundColor: 'rgba(0, 203, 115, 0.3)',
        borderWidth: 3,
        tension: 0.4,
        pointBackgroundColor: '#00CB73',
        pointRadius: 5,
        pointBorderWidth: 2,
        pointBorderColor: '#fff',
      },
    ],
  };

  const chartTitle = customData ? 'Total Loads' : currentLoad ? `Load ${currentLoad}` : 'Select Load';

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: chartTitle },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Kilowatts (kW)' },
        grid: { color: 'rgba(255,255,255,0.08)' }
      },
      x: {
        grid: { display: false }
      }
    },
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '0',
    fontFamily: 'sans-serif',
    backgroundColor: '#000000'
  };

  const chartWrapperStyle = {
    flexGrow: 1,
    minHeight: '0',
    position: 'relative'
  };

  return (
    <div style={containerStyle}>
      <div style={chartWrapperStyle}>
        <Line data={data} options={options} />
      </div>
      <footer style={{ marginTop: '10px', paddingTop: '10px', fontSize: '0.8rem', color: '#999' }}>
        Status: Connected to Firebase
      </footer>
    </div>
  );
};

export default PowerUsageDashboard;