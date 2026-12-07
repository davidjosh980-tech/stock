import express from 'express';
import pool from '../config/db.js';

export const home = async (req, res) => {
    const result = await pool.query('SELECT * FROM transactions');
    res.render('port/home', {
        layout: 'layouts/main',
        products: result.rows,
        status: false
    });
};

export const deleteProduct = async (req, res) => {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM transactions WHERE id = $1 RETURNING id', [id]);
    res.redirect('/');
};

export const add = async (req, res) => {
    const { name, quantity, price, sku, category, salePrice } = req.body;
    console.log(req.body);
    const result = await pool.query('SELECT * FROM transactions WHERE name = $1', [name]);

    if (!name && !price && !quantity && !sku && category && !salePrice) {
        return res.send('please fill all fields');
    } else if (result.rows.length > 0) {
        return res.send('Product already exists')
    } else {
        const product = await pool.query(`INSERT INTO transactions (name, stock, price, sku, category, sale) VALUES ($1, $2, $3, $4, $5, $6)`, [name, quantity, price, sku, category, salePrice]);
        req.session.product = {
            id: product.id,
            name: product.name
        };
        res.redirect('/');
    }
};

export const addPage = (req, res) => {
    res.render('port/add', {
        layout: 'layouts/main'
    });
}

export const buy = async (req, res) => {
    const { buyName, buyAmount, buyPrice } = req.body;
    console.log(req.body);

    if (!buyName && !buyPrice && !buyAmount) {
        return res.send('please fill all fields');
    }

    const product = await pool.query('SELECT * FROM transactions WHERE name=$1', [buyName]);
    const products = product.rows[0];
    let newStock = Number(products.stock) + Number(buyAmount);
    await pool.query('UPDATE transactions SET stock = $1 WHERE id = $2',[newStock, product.rows[0].id]);
    
    const buy =  await pool.query(`INSERT INTO buy (name, amount, price) VALUES ($1, $2, $3)`,[buyName, buyAmount, buyPrice]);

    return res.send('Transaction confirmed');
};

export const trade = async (req, res) => {
    const { name, amount, price } = req.body;

    if (!name && !price && !amount) {
        return res.send('please fill all fields');
    }

    const product = await pool.query('SELECT * FROM transactions WHERE name=$1', [name]);
    const products = product.rows[0];
    let newStock = Number(products.stock) - Number(amount);
    await pool.query('UPDATE transactions SET stock = $1 WHERE id = $2',[newStock, product.rows[0].id]);
    const sales = await pool.query(`INSERT INTO sales (name, amount, price) VALUES ($1, $2, $3)`, [name, amount, price]);

    let amt = Number(price) - Number(amount);
    return res.send('Transaction confirmed');
};

export const tradePage = async (req, res) => {
    const product = await pool.query('SELECT * FROM transactions');
    const sales = await pool.query('SELECT * FROM sales');
    res.render('port/trade', {
        layout: 'layouts/main',
        products: product.rows,
        sales: sales.rows
    });
}

export const buyPage = async (req, res) => {
    const product = await pool.query('SELECT * FROM transactions');
    res.render('port/buy', {
        layout: 'layouts/main',
        products: product.rows
    });
}

export const revenue = async (req, res) => {
    const sales = await pool.query('SELECT * FROM sales');
    const buys = await pool.query('SELECT * FROM buy');

    const buyRow = buys.rows;
    const sellRow = sales.rows;

    for (let i = 0; i < buyRow.length; i++) {
        let buyTotal = Number(buyRow[i].amount) * Number(buyRow[i].price);
        const tot1 = await pool.query('UPDATE buy SET totalprice = $1 WHERE id = $2', [buyTotal, buyRow[i].id]);
    }

    for (let i = 0; i < sellRow.length; i++) {
        let sellTotal = Number(sellRow[i].amount) * Number(sellRow[i].price);

        const tot2 = await pool.query('UPDATE sales SET totalprice = $1 WHERE id = $2', [sellTotal, sellRow[i].id]);
    }

    let totalProfit = new Array();
    let totaloss = new Array();
    
    for (let i = 0; i < sellRow.length; i++) {
        totalProfit[i] = sellRow[i].totalprice;
    }
    
    for (let i = 0; i < buyRow.length; i++) {
        totaloss[i] = buyRow[i].totalprice;
    }
    
    let profit = 0;
    let loss = 0;

    totalProfit.forEach((s, i) => {
        i = 0;
        profit += Number(s);
        i++;
    });

    totaloss.forEach((l, i) => {
        i = 0;
        loss += Number(l);
        i++;
    });
    
    const revenue = Number(profit) - Number(loss);
    
    res.render('port/revenue', {
        layout: 'layouts/main',
        sales: sales.rows,
        buys: buys.rows,
        revenue: revenue,
        profit: profit,
        loss: loss,
    });
};

export const logout = (req, res) => {
    res.render('port/logout', {
        layout: 'layouts/main'
    });
};