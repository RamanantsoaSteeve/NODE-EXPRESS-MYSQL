import express from 'express';
import mysql from 'mysql2/promise';
import type { Application, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { RowDataPacket } from 'mysql2/promise';

const __filename:string = fileURLToPath(import.meta.url);
const __dirname:string = dirname(__filename);


const app: Application = express();
const PORT: number = 3000;
const connecter = mysql.createPool({
  host: 'localhost',
  user: 'steeve',
  password: 'Steve123!',
  database: 'first_database',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

interface TodoItem {
  id: number;
  description: string;
  created_at: number;
  update_at:number;
  finsed_at:number;
  is_finished:boolean;
  author:string;
}


connecter.getConnection()
  .then(() => {
    console.log('Connexion à la base de données réussie.');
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
    if(req.params.id === 'all'){
      connecter.execute('SELECT * FROM todo')
        .then(([rows]) => {
          res.json(rows);
    })
      .catch((err: Error) => {
        console.error('Erreur lors de la récupération des données :', err);
      
    });} else if (isNaN(Number(req.params.id))) {
      res.status(400).send('ID invalide');

    } else if (!isNaN(Number(req.params.id))) {
      const id = Number(req.params.id);
      connecter.execute('SELECT * FROM todo WHERE id = ?', [id])
        .then(([rows]) => {
          if ((rows as TodoItem[]).length === 0) {
            res.status(404).send('Tâche non trouvée');
          } else {
            res.json(rows);
          }
        })
        .catch((err: Error) => {
          console.error('Erreur lors de la récupération des données :', err);
          res.status(500).send('Erreur serveur');
        });
    }
  } else if (req.params.status === 'delete') {
    if (isNaN(Number(req.params.id))) {
      res.status(400).send('ID invalide');
    } else {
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
  }
});


app.put('/update/:id/:newtask', (req: Request, res: Response) => {
  if (isNaN(Number(req.params.id))) {
    res.status(400).send('ID invalide');
  } else {
    const id = Number(req.params.id);
    const newTask = req.params.newtask;
    connecter.execute('UPDATE todo SET task = ? WHERE id = ?', [newTask, id])
      .then(() => {
        res.send(`Tâche avec l'ID ${id} mise à jour avec succès`);
      })
      .catch((err: Error) => {
        console.error('Erreur lors de la mise à jour des données :', err);
        res.status(500).send('Erreur serveur');
      });
  }
});



app.delete('/deleteall', (req: Request, res: Response) => {
  connecter.execute('DELETE FROM todo')
    .then(() => {
      res.send('Toutes les tâches ont été supprimées avec succès');
    })
    .catch((err: Error) => {
      console.error('Erreur lors de la suppression des tâches :', err);
      res.status(500).send('Erreur serveur');
    });
});

app.put('/:status/:id', (req:Request, res: Response) => {
  if (isNaN(Number(req.params.id))) {
    res.status(400).send('ID invalide');

  } else {
    const id = Number(req.params.id);
    const finish = (String(req.params.status))

    if (finish !== 'isfinish' && finish !== 'notfinish') {
      res.status(500).send('Erreur serveur')

    } else if (finish === 'isfinish'){
      connecter.execute('UPDATE todo SET is_finish = ? WHERE id = ?', [1 , id])
        .then(() => {
          res.send(`Tâche avec l'ID ${id} mise à jour avec succès`);
        })
        .catch((err: Error) => {
          console.error('Erreur lors de la mise à jour des données :', err);
          res.status(500).send('Erreur serveur');
      });

    } else if (finish === 'notfinish' ) {

      connecter.execute('UPDATE todo SET is_finish = ? WHERE id = ?', [0 , id])
        .then(() => {
          res.send(`Tâche avec l'ID ${id} mise à jour avec succès`);
        })
        .catch((err: Error) => {
          console.error('Erreur lors de la mise à jour des données :', err);
          res.status(500).send('Erreur serveur');
        })
  }
}});  



app.listen(PORT, () => {
  console.log(`Serveur en cours d'exécution sur http://localhost:${PORT}`);
});

