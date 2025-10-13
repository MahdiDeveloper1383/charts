import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ChartDefinition } from './interfaces/Chart';
import Chart from './Chart';
import './App.css'
function App() {
  const [charts, setCharts] = useState<ChartDefinition[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCharts = async () => {
      try {
        const response = await axios.get(
          'https://gist.githubusercontent.com/neysidev/15a03751c9732a5a13b4ff1e1a3afe8d/raw/50b9524ba3a3bfdfcee166cd0afafd8f48ed2049/data.json'
        );
        setCharts(response.data);
        setError(null); // Clear any previous error
      } catch (err) {
        setError('Failed to fetch chart data. Please try again later.');
      }
    };

    fetchCharts();
  }, []);

  return (
    <React.Fragment>
      <div className="App flex justify-center items-center overflow-hidden min-h-screen bg-gray-100">
        {error ? (
          <div className="error-message text-center">
            <p className="text-red-500 text-xl">{error}</p>
          </div>
        ) : (
          charts.map((chart, index) => (
            <div className="text-7xl m-5" key={index}>
              <h2 className="text-center text-blue-600">{chart.title}</h2>
              <Chart data={chart.data} />
            </div>
          ))
        )}
      </div>
    </React.Fragment>
  );
}

export default App;