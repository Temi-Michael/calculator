import '../App.css'
import { useEffect, useState } from 'react'

export default function History({ refreshKey, onCleared }) {
    const [entries, setEntries] = useState([]);

    useEffect(() => {
        let cancelled = false;

        fetch('/api/calculations')
            .then((res) => res.json())
            .then((data) => {
                if (!cancelled) setEntries(data);
            })
            .catch((err) => console.error('Failed to load calculation history', err));

        return () => {
            cancelled = true;
        };
    }, [refreshKey]);

    const clearHistory = async () => {
        try {
            await fetch('/api/calculations', { method: 'DELETE' });
            setEntries([]);
            onCleared();
        } catch (err) {
            console.error('Failed to clear calculation history', err);
        }
    };

    return (
        <div className="historyFrame">
            <h3>History</h3>
            {entries.length === 0 ? (
                <p className="historyEmpty">No calculations yet</p>
            ) : (
                <ul className="historyList">
                    {entries.map((entry) => (
                        <li key={entry.id} className="historyItem">
                            <span>{entry.expression}</span>
                            <span>= {entry.result}</span>
                        </li>
                    ))}
                </ul>
            )}
            <button type="button" className="clearHistoryBtn" onClick={clearHistory}>
                Clear History
            </button>
        </div>
    )
}
