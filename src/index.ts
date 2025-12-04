import express from 'express';
import mysql from 'mysql2/promise';
import type { Application, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import dotenv from 'dotenv';
dotenv.config()

const __filename: string = fileURLToPath(import.meta.url);
const __dirname: string = dirname(__filename);
const PORT = process.env.PORT || 3000;
const app: Application = express();

const isItFinished = (finish: string): boolean => {
  switch (finish) {
    case 'isfinish':
      return true;
    case 'notfinish':
      return false;
    default:
      throw new Error(`Invalid finish value: ${finish}`);
  }
}


const connecter = mysql.createPool({
  host: process.env.DB_HOST as string,
  user: process.env.DB_USER as string,
  password: process.env.DB_PASSWORD as string,
  database: process.env.DB_NAME as string,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});



interface TodoItem {
  id: number;
  description: string;
  created_at: number;
  update_at: number;
  fined_at: number;
  is_finished: boolean;
  author: string;
}


connecter.getConnection()
  .then(() => {
    console.log('Connection à la base de donees réussie.');
    connecter.releaseConnection;
  })
  .catch((err: Error) => {
    console.error('Erreur de connexion à la base de données :', err);
  });


app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});




app.get('/:status/:id', (req: Request, res: Response) => {
  if (req.params.status === 'recover') {
    if (req.params.id === 'all') {
      connecter.execute('SELECT * FROM todo')
        .then(([rows]) => {
          res.json(rows);
        })
        .catch((err: Error) => {
          console.error('Erreur lors de la récupération des données :', err);
        });
      return;
    }


    if (isNaN(Number(req.params.id))) {
      res.status(400).send('ID invalide');
      return;
    }


    if (!isNaN(Number(req.params.id))) {
      const id = Number(req.params.id);
      connecter.execute('SELECT * FROM todo WHERE id = ?', [id])

        .then(([rows]) => {
          if (!(rows as TodoItem[]).length) { return res.status(404).send('Tâche non trouvée'); }

          res.json(rows);
        })
        .catch((err: Error) => {
          console.error('Erreur lors de la récupération des données :', err);
          res.status(500).send('Erreur serveur');
        });
    }
  }


  if (req.params.status === 'delete') {

    if (isNaN(Number(req.params.id))) { return res.status(400).send('ID invalide'); }

    const id = Number(req.params.id);
    connecter.execute('DELETE FROM todo WHERE id = ?', [id])
      .then(() => {
        res.send(`Tâche avec l'ID ${id} supprimée avec succès`);
      })
      .catch((err: Error) => {
        console.error('Erreur lors de la suppression des données :', err);
        res.status(500).send('Erreur serveur');
      });
  }
});



app.put('/update/:id/:newtask', (req: Request, res: Response) => {

  if (isNaN(Number(req.params.id))) { return res.status(400).send('ID invalide'); }

  if (!isNaN(Number(req.params.id))) {
    const id = Number(req.params.id);
    const newTask = req.params.newtask;

    connecter.execute('UPDATE todo SET task = ? WHERE id = ?', [newTask, id])

      .then(() => { res.send(`Tâche avec l'ID ${id} mise à jour avec succès`); })

      .catch((err: Error) => {
        console.error('Erreur lors de la mise à jour des données :', err);
        res.status(500).send('Erreur serveur');
      });
  }
});



app.delete('/deleteall', (req: Request, res: Response) => {
  connecter.execute('DELETE FROM todo')

    .then(() => { res.send('Toutes les tâches ont été supprimées avec succès'); })

    .catch((err: Error) => {
      console.error('Erreur lors de la suppression des tâches :', err);
      res.status(500).send('Erreur serveur');
    });
});




app.put('/:status/:id', (req: Request, res: Response) => {

  if (isNaN(Number(req.params.id))) { return res.status(400).send('ID invalide'); }

  if (!isNaN(Number(req.params.id))) {
    const id = Number(req.params.id);
    const finish = (String(req.params.status))


    if (finish !== 'isfinish' && finish !== 'notfinish') { return res.status(500).send('Erreur serveur'); }

    connecter.execute('UPDATE todo SET is_finish = ? WHERE id = ?', [isItFinished(finish), id])
      .then(() => {
        res.send(`Tâche avec l'ID ${id} mise à jour avec succès`);
      })
      .catch((err: Error) => {
        console.error('Erreur lors de la mise à jour des données :', err);
        res.status(500).send('Erreur serveur');
      });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur en cours d'exécution sur http://localhost:${PORT}`);
});


