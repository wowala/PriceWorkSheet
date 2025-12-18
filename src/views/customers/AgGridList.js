import React from 'react'
import { AgGridReact } from 'ag-grid-react'

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

function AgGridList() {

    const rowData = [
        {Make: 'Ford', Model: 'Focus', Price: '2000000'},
        {Make: 'Toyota', Model: 'Fielder', Price: '1000000'},
        {Make: 'Subaru', Model: 'Imprezza', Price: '1500000'}
    ]

    const columnDefs = [
        {field: 'Make'},
        {field: 'Model'},
        {field: 'Price'}
    ]
  return (
    <div className='ag-theme-alpine' style={{ height: 500 }}>
        <AgGridReact rowData={rowData} columnDefs={columnDefs}/>
    </div>
  );
}

export default AgGridList