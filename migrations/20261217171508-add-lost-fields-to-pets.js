export const up = async (db) => {
  await db.collection('pets').updateMany(
    { lostSince: { $exists: false } },
    {
      $set: {
        lostSince: null,
        lastSeenLocation: null,
        lastSeenAt: null,
      },
    },
  );
};

export const down = async (db) => {
  await db.collection('pets').updateMany(
    {},
    {
      $unset: {
        lostSince: '',
        lastSeenLocation: '',
        lastSeenAt: '',
      },
    },
  );
};
