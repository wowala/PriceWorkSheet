import { Button } from 'react-bootstrap'
import React from 'react'
import {CSVLink} from 'react-csv'


export default function ExportToExcel(details) {
  return (
    
    <CSVLink data={details}>
        <Button className='btn-success'>Export to Excel</Button>
    </CSVLink>
 
  )
}
