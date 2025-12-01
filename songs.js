const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Upload song
router.post('/', auth, upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, artist, album, genre, lyrics } = req.body;
    if (!req.files || !req.files.audio) return res.status(400).json({ message: 'Audio file required' });

    const audioPath = req.files.audio[0].path.replace(/\\/g, '/');
    const coverPath = req.files.cover && req.files.cover[0] ? req.files.cover[0].path.replace(/\\/g, '/') : null;

    const song = new Song({
      title,
      artist,
      album,
      genre,
      lyrics,
      audioPath,
      coverPath,
      uploadedBy: req.user.id
    });

    await song.save();
    res.json(song);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all songs
router.get('/', async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 }).populate('uploadedBy', 'name email');
    res.json(songs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single song
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id).populate('uploadedBy', 'name email');
    if (!song) return res.status(404).json({ message: 'Song not found' });
    res.json(song);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete song
router.delete('/:id', auth, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });

    await song.remove();
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;