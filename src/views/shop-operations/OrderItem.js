import React from 'react';
import { BiTrash } from 'react-icons/bi';
import EditableField from './EditableField';
const OrderItem = ({ id, stockCode, stockDescription, itemSerialNumber, branchName, supplierName,datePurchased, onDeleteItem, onEdtiItem }) => {
  const deleteItemHandler = () => {
    onDeleteItem(id);
  };

  return (
    <tr>
      {/* <td style={{ width: '4%', alignSelf: 'center' }}>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'idx',
            placeholder: 'id',
            value: idx,
            id: id
          }}
        />
      </td> */}
      <td style={{ width: '10%', fontSize: '1px' }}>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'stockCode',
            placeholder: 'stock code',
            value: stockCode,
            id: id
          }}
        />
      </td>
      <td>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'stockDescription',
            placeholder: 'stock description',
            value: stockDescription,
            id: id
          }}
        />
      </td>
      <td style={{ width: '20%'}}>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'itemSerialNumber',
            placeholder: 'serial No.',
            value: itemSerialNumber,
            id: id
          }}
        />
      </td>
      <td>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'branchName',
            value: branchName,
            id: id
          }}
        />
      </td>

      <td>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'supplierName',
            value: supplierName,
            id: id
          }}
        />
      </td>

      <td>
        <EditableField
          onEditItem={(event) => onEdtiItem(event)}
          cellData={{
            type: 'text',
            name: 'datePurchased',
            value: datePurchased,
            id: id
          }}
        />
      </td>

      <td className="text-center" style={{ minWidth: '50px' }}>
        <BiTrash
          onClick={deleteItemHandler}
          style={{ height: '30px', width: '30px', padding: '2.5px' }}
          className="text-white mt-0 btn btn-danger"
        />
      </td>
    </tr>
  );
};

export default OrderItem;
