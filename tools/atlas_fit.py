"""Shared BodyParts3D 4.0 registration for the atlas and regional additions."""
import numpy as np

# Cubic radial basis deformation from the straight source hand into the atlas pose.
# Local coordinates are mirrored before fitting and restored after the wrist blend.
hand=np.array([
 [250,118,801,493,112,20],[228,125,795,481,94,25],[274,126,800,510,128,24],
 [256,141,753,545,65,46],[301,149,759,579,103,60],[318,166,728,611,102,81],
 [285,139,721,593,64,44],[298,159,694,620,43,56],[306,180,666,644,24,66],
 [263,140,723,578,46,43],[272,167,686,603,13,60],[277,188,658,627,-12,71],
 [248,140,728,560,35,44],[250,167,691,577,1,55],[249,186,669,596,-26,62],
 [229,141,734,538,30,43],[225,163,705,549,4,52],[223,176,682,558,-18,58],
 [250,116,750,540,65,25],[240,110,830,460,145,20]],dtype=float)
def radial(a):
    return (np.sum((a[:,None,:]-hand[None,:,:3])**2,axis=2)/10000)**1.5
aff=np.c_[np.ones(len(hand)),hand[:,:3]]
coeff=np.linalg.solve(np.block([[radial(hand[:,:3])+np.eye(len(hand))*.0003,aff],[aff.T,np.zeros((4,4))]]),
                      np.vstack([hand[:,3:],np.zeros((4,3))]))

def fit(pts,k,n):
    x,y,z = pts.T
    t = np.abs(x)
    h = 496+(z-1360)*.793
    neck = np.clip((h-495)/86,0,1)
    lo = np.clip((325-h)/115,0,1)
    X = x*(.91-.09*lo)
    Z = (-y-100)*(.66-.12*lo-.20*neck)+14+neck*12+lo*7
    if k in ('skull','jaw','eyes','iris','ocular','orbital','brain','nerves'):
        return np.c_[x*.86, (z-1518)*.902+686, (-y-80)*.87+46]
    if k=='legFlow':
        center=np.interp(z,[470,650,830],[59,48,60])
        return np.c_[np.sign(x)*(np.interp(z,[470,650,830],[118,82,61])+.6*(t-center)),
                     np.interp(z,[470,650,830],[-285,-112,76]),(-y-100)*.57+20]
    if k in ('forearm','armFlow','palm','hands'):
        q=fit(pts,'arms',n)
        sel=z<842
        c=np.c_[t[sel],-y[sel],z[sel]]
        w=np.clip((842-z[sel])/50,0,1)[:,None]
        warped=np.c_[radial(c),np.ones(len(c)),c]@coeff
        warped[:,0]*=np.sign(x[sel])
        q[sel]+=w*(warped-q[sel])
        return q
    if k in ('calf','feet','sole'):
        q=fit(pts,'legs',n)
        d=-y-72
        lateral=t-71
        foot=np.c_[np.sign(x)*(184+.81*lateral-.379*d),-738+.93*z,2+.962*d+.34*lateral]
        return q+np.clip((36-z)/53,0,1)[:,None]*(foot-q)
    if k in ('upper','arms'):
        # Bind the two arm segments separately, blending at the elbow.
        u = np.interp(z,[780,1030,1310],[2,1,0])
        a = t-np.interp(u,[0,1,2],[165,211,250])
        X = np.sign(x)*(np.interp(u,[0,1,2],[155,337,494])+.46*a)
        h = np.interp(u,[0,1,2],[464,289,117])+.43*a+.5*np.maximum(0,z-1310)
        Z = np.interp(u,[0,1,2],[0,10,19])+(-y-np.interp(u,[0,1,2],[76,68,114]))*.58
    elif k in ('lower','legs'):
        h = np.interp(z,[-100,0,390,790,930],[-830,-735,-354,10,126])
        a = np.interp(h,[-800,-715,-550,-360,-160,5,126],[186,183,165,138,104,86,84])
        origin = np.interp(h,[-800,-360,0,126],[74,73,106,80])
        X = np.sign(x)*(a+(t-origin)*np.interp(h,[-710,-580],[.57,.76]))
        Z = np.interp(h,[-800,-500,-350,-195,0,125],[5,-6,14,29,15,12])+(-y-np.interp(h,[-750,-480,-360,-160,0],[77,94,82,96,80]))*.54
    elif k=='torso':
        X=x*.80
        Z=(-y-100)*(.60-.20*neck)+12+neck*22
    return np.c_[X,h,Z]
