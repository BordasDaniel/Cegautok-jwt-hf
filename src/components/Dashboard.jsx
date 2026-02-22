import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

export const Dashboard = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [tokenData, setTokenData] = useState(null);
  const [gepjarmuList, setGepjarmuList] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setTokenData(decoded);
      } catch {
        handleLogout();
      }
    }
  }, [token]);

  useEffect(() => {
    const fetchGepjarmuList = async () => {
      setListLoading(true);
      setListError('');
      try {
        const response = await axios.get(
          'https://localhost:7087/api/Gepjarmu/Gepjarmus',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setGepjarmuList(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setListError('A munkamenet lejárt. Kérjük, jelentkezzen be újra!');
        } else {
          setListError('Nem sikerült betölteni a gépjármű listát.');
        }
        console.error('Gépjármű lekérés hiba:', err);
      } finally {
        setListLoading(false);
      }
    };

    if (token) fetchGepjarmuList();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const isExpired = tokenData?.exp
    ? new Date(tokenData.exp * 1000) < new Date()
    : false;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">
          <i className="bi bi-speedometer2 me-2"></i>Vezérlőpult
        </h1>
        <button className="btn btn-outline-danger" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2"></i>Kijelentkezés
        </button>
      </div>

      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-primary text-white">
          <i className="bi bi-shield-lock me-2"></i>Munkamenet adatai
        </div>
        <div className="card-body">
          {tokenData ? (
            <div className="row g-3">
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-person-circle fs-4 text-primary"></i>
                  <div>
                    <small className="text-muted d-block">Felhasználó</small>
                    <strong>{tokenData.username ?? tokenData.sub ?? 'N/A'}</strong>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-2">
                  <i
                    className={`bi ${isExpired ? 'bi-x-circle-fill text-danger' : 'bi-clock-fill text-success'} fs-4`}
                  ></i>
                  <div>
                    <small className="text-muted d-block">Token lejárat</small>
                    <strong>
                      {tokenData.exp
                        ? new Date(tokenData.exp * 1000).toLocaleString('hu-HU')
                        : 'Nincs lejárat'}
                    </strong>
                    {isExpired && (
                      <span className="badge bg-danger ms-2">Lejárt!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <span className="spinner-border spinner-border-sm me-2"></span>
              Adatok betöltése...
            </div>
          )}
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-car-front me-2"></i>Gépjárművek
          </span>
          {!listLoading && !listError && (
            <span className="badge bg-light text-dark">
              {gepjarmuList.length} db
            </span>
          )}
        </div>
        <div className="card-body p-0">
          {listLoading && (
            <div className="text-center py-4">
              <span className="spinner-border text-primary me-2"></span>
              Gépjármű lista betöltése...
            </div>
          )}

          {listError && (
            <div className="alert alert-danger m-3">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {listError}
            </div>
          )}

          {!listLoading && !listError && gepjarmuList.length === 0 && (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-inbox fs-3 d-block mb-2"></i>
              Nincs megjeleníthető gépjármű.
            </div>
          )}

          {!listLoading && !listError && gepjarmuList.length > 0 && (
            <div className="table-responsive">
              <table className="table table-striped table-hover mb-0">
                <thead className="table-dark">
                  <tr>
                    {Object.keys(gepjarmuList[0]).map((key) => (
                      <th key={key} className="text-capitalize">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gepjarmuList.map((item, index) => (
                    <tr key={item.id ?? index}>
                      {Object.values(item).map((val, i) => (
                        <td key={i}>
                          {val === null || val === undefined ? (
                            <span className="text-muted fst-italic">—</span>
                          ) : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
