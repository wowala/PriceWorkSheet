import moment from 'moment';

const sales = {
     
    shopSales:[
        {   id: 1,
            shopNo:'01',
            shopName:'River Road',
            date: moment('2023-11-23').format("MM/DD/YYYY"),
            cashSales:2000,
            hpSales:2500,
            cs:0,
            totalSales:4500,
            installment:3000,
            deposit:2800,
            cashCollection:1000,
            totalCollection:6800
        },
        {
            id: 2,
            shopNo:'02',
            shopName:'Kisumu',
            date: moment('2023-11-23').format("MM/DD/YYYY"),
            cashSales:2500,
            hpSales:4500,
            cs:1000,
            totalSales:8000,
            installment:3000,
            deposit:2000,
            cashCollection:1000,
            totalCollection:6000
        },
        {
            id: 3,
            shopNo:'03',
            shopName:'Biashara',
            date: moment('2023-11-23').format("MM/DD/YYYY"),
            cashSales:8000,
            hpSales:10000,
            cs:0,
            totalSales:18000,
            installment:15000,
            deposit:5000,
            cashCollection:2000,
            totalCollection:22000
        }
    ]
}
export default sales;