# SupplyChain AI — Manager workspace

A light, responsive React + TypeScript interface for the existing demand forecasting FastAPI backend. It uses Tailwind CSS v4, Vite, local shadcn-compatible UI components, TanStack Query, Axios, React Router, Recharts and Lucide.

## Replace the existing frontend (Windows)

1. Stop the old frontend dev server (Ctrl+C). Keep a backup of your existing frontend folder and its .env file; replace only the frontend folder. Do not overwrite backend/, datasets/, models/, outputs/, notebooks/ or your virtual environment.
2. Extract this archive into your SupplyChain project root so that frontend/ is alongside backend/.
3. In PowerShell at the project root, run:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm ci
   npm run dev
   ```

   If you had a customized .env, restore it instead of copying .env.example.

4. In a separate PowerShell terminal at the project root, start your already working backend:

   ```powershell
   .\venv313\Scripts\Activate.ps1
   cd backend
   python -m uvicorn main:app --reload
   ```

5. Open http://localhost:5173. The API URL defaults to http://127.0.0.1:8000. Keep the existing FastAPI CORS configuration for localhost:5173. The backend's Swagger page remains http://127.0.0.1:8000/docs.

## Manager workflow

- Overview: saved forecast total, estimated unit demand, stores, weekly demand outlook and stock plan preview.
- Demand planning: saved forecast, historical sales, and a single custom forecast form for the supported next historical week. Advanced promotion and economic inputs are collapsed. The custom forecast does not modify saved reports or inventory calculations.
- Inventory planning: estimated demand, buffer stock, reorder point and target stock. Filter by store and department, select a recommendation and enter an actual inventory position (on hand + inbound orders − backorders). If it is at or below the reorder point, the interface suggests rounding up the gap to the target. This is an illustrative order-up-to check, not an actual purchase order. The optional what-if panel calls the existing simulation API and does not write to the saved plan.
- Reports: backend-supplied business reports with filters and download buttons; model comparison and diagnostic reports are not in the manager's list.
- Forecast quality (secondary): the selected model's historical validation error and improvement over the baseline; technical selected-model details are collapsed. No model-by-model predictions, feature plots or model comparison.
- Help & data (secondary): data-source explanation and connection status.

## Existing API contracts

The frontend preserves the previous API paths and response field names:

| Area             | Endpoints                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Overview         | GET /health, /api/dashboard/summary, /api/forecasts/summary, /api/forecasts/trend, /api/inventory/summary, /api/inventory |
| Forecast         | GET /api/forecasts/summary, /api/forecasts/trend, /api/forecasts                                                          |
| History          | GET /api/sales/summary, /api/sales/trend, /api/sales                                                                      |
| Custom forecast  | GET /api/predictions/status, POST /api/predictions/predict                                                                |
| Inventory        | GET /api/inventory/summary, /api/inventory, /api/inventory/parameters, POST /api/inventory/simulate                       |
| Reports          | GET /api/reports/available and returned report download endpoints                                                         |
| Forecast quality | GET /api/ml/best-model                                                                                                    |
| Shared filters   | GET /api/stores, /api/departments, /api/stores/{store_id}/departments                                                     |

The prior backend remains unchanged. No mock data ships in the application. Unavailable API values appear as dashes, empty states or errors. Store/department/date filters are applied by the backend. USD reflects the source dataset currency.

## Limitations

This is a historical retail planning project, not a live inventory system. The forecast period is historical and expected sales have no future actuals in the test data. Unit demand and stock targets depend on assumed selling prices and simulated parameters. Stock checks depend on the user's manually entered inventory position and the saved recommendation for the selected week, and do not account for supplier minimums, pack sizes or more complex ordering constraints. No purchase orders are placed. Forecast quality is validation performance, not current accuracy.

The supplied frontend is based on the earlier project's API contracts. The actual Windows backend, trained model and datasets are not included in this archive. Local test fixtures are used only for development checks, not in the user interface.

## Development

```powershell
npm run build
npm run preview
npm run format:check
```

The production output is dist/. Configure your production host to rewrite non-file routes to index.html, set VITE_API_BASE_URL at build time, and add the deployed origin to FastAPI CORS. Node 20 or 22+ recommended. No new shadcn initialization is needed.
