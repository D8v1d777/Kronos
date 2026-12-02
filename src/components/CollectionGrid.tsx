import { CollectionPiece } from './CollectionPiece';
import { watchCollection } from '../data/watchConfig';

export function CollectionGrid() {
  return (
    <div className="collection-grid" role="list" aria-label="Kronos watch collection">
      {watchCollection.map((watch, index) => (
        <CollectionPiece key={watch.id} watch={watch} index={index} />
      ))}
    </div>
  );
}