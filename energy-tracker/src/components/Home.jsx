import { useState, useEffect } from "react";
import { ref, onValue, off } from "firebase/database";
import { database } from "../firebase";
import Databox from "./Databox";
import PowerUsageDashboard from "./graphexample";
import "./Home.css"

const MOCK_DATABASE_1 = [
  { timestamp: '08:00', usage: 1.2 },
  { timestamp: '10:00', usage: 1.8 },
  { timestamp: '12:00', usage: 4.5 },
  { timestamp: '14:00', usage: 3.2 },
  { timestamp: '16:00', usage: 2.9 },
  { timestamp: '18:00', usage: 5.1 },
  { timestamp: '20:00', usage: 4.2 },
  { timestamp: '22:00', usage: 1.5 },
];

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

export default function Home({ currentLoad, currentPage }) {
  const [load1Data, setLoad1Data] = useState([]);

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

  useEffect(() => {
    const load1Ref = ref(database, "load1");

    const listener = (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const dataArray = parseFirebaseArrays(val)
          .sort((a, b) => {
            if (typeof a.timestamp === 'number' && typeof b.timestamp === 'number') {
              return a.timestamp - b.timestamp;
            }
            return String(a.timestamp).localeCompare(String(b.timestamp));
          });
        setLoad1Data(dataArray);
      } else {
        setLoad1Data([]);
      }
    };

    onValue(load1Ref, listener);
    return () => off(load1Ref, 'value', listener);
  }, []);

  const combineLoads = () => {
    const merged = {};

    const addEntry = (entry) => {
      if (!merged[entry.timestamp]) {
        merged[entry.timestamp] = { timestamp: entry.timestamp, usage: 0 };
      }
      merged[entry.timestamp].usage += entry.usage;
    };

    load1Data.forEach(addEntry);
    // load2 and load3 are empty for now

    return Object.values(merged).sort((a, b) => {
      if (typeof a.timestamp === 'number' && typeof b.timestamp === 'number') {
        return a.timestamp - b.timestamp;
      }
      return String(a.timestamp).localeCompare(String(b.timestamp));
    });
  };

  if (currentPage === 'home') {
    const combinedData = combineLoads();
    const totalUsage = combinedData.reduce((sum, entry) => sum + entry.usage, 0).toFixed(1);
    const totalCost = (totalUsage * 1.25).toFixed(2);

    return (
      <div className="Usage home-page">
        <div className="home-grid-single">
          <div className="home-card home-chart-card">
            <h2>Total Loads</h2>
            <PowerUsageDashboard customData={combinedData} />
          </div>
          <div className="home-card home-summary-card">
            <Databox name="Total Usage" value={totalUsage} unit="kWh" />
            <Databox name="Total Cost" value={totalCost} unit="EGP" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentLoad) {
    return (
      <div className="Usage no-load-selected">
        <p>Please select a load from the charts menu.</p>
      </div>
    );
  }

  const getCurrentData = () => {
    if (currentLoad === 1) return load1Data;
    if (currentLoad === 2) return MOCK_DATABASE_2;
    if (currentLoad === 3) return MOCK_DATABASE_3;
    return [];
  };

  const currentData = getCurrentData();
  const totalUsage = currentData.reduce((sum, entry) => sum + entry.usage, 0);
  const instantPower = currentData.length > 0 ? currentData[currentData.length - 1].usage : 0;
  const estimatedBill = (totalUsage * 1.25).toFixed(2);

  return (
    <div className="Usage">
      <div className="chart-container">
        <PowerUsageDashboard currentLoad={currentLoad} />
      </div>
      <div className="databoxes">
        <Databox name="Instant Power" value={currentData.length > 0 ? instantPower : '-'} unit="kW"/>
        <Databox name="Today's Total Usage" value={currentData.length > 0 ? totalUsage.toFixed(1) : '-'} unit="kWh"/>
        <Databox name="Estimated Monthly Bill" value={currentData.length > 0 ? estimatedBill : '-'} unit="EGP"/>
      </div>
    </div>
  )
}